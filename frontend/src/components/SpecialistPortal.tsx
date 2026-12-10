"use client";
import React, { useState, useEffect } from "react";

const h = React.createElement;
type InputChange = React.ChangeEvent<HTMLInputElement & HTMLSelectElement>;

interface AppointmentItem {
  id: string;
  startTime: string;
  status: string;
  finalPrice: number;
  discountApplied?: number;
  promoName?: string | null;
  rating: number | null;
  client: { id: string; fullName: string; phone: string | null; loyaltyStamps: number };
  service?: { name: string; price?: number };
}

interface ClientBasic {
  id: string;
  fullName: string;
  phone: string | null;
}

interface StudioService {
  id: string;
  name: string;
  durationMin: number;
  price: number;
}

export function SpecialistPortal({
  specialistId,
  specialistName,
  commissionPct = 50,
  initialBreaks = ["13:00"],
}: {
  specialistId: string;
  specialistName: string;
  commissionPct?: number;
  initialBreaks?: string[];
}) {
  const [activeTab, setActiveTab] = useState<"AGENDA" | "HISTORIAL">("AGENDA");
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [clients, setClients] = useState<ClientBasic[]>([]);
  const [services, setServices] = useState<StudioService[]>([]);
  const [breakHours, setBreakHours] = useState<string[]>(initialBreaks);
  const [calendarDate, setCalendarDate] = useState(() => new Date().toISOString().split("T").at(0) || "");
  const [studioHours, setStudioHours] = useState<string[]>(["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"]);
  const [promoRates, setPromoRates] = useState({ full: 40, twin: 10, bday: 20 });
  const [checkoutApp, setCheckoutApp] = useState<AppointmentItem | null>(null);
  const [selectedPromo, setSelectedPromo] = useState<"NONE" | "FULL_MOON" | "TWIN_MOON" | "BIRTHDAY">("NONE");
  const [activeSlotModal, setActiveSlotModal] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [selectedServiceName, setSelectedServiceName] = useState("");
  const [rescheduleAppId, setRescheduleAppId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  const loadData = async () => {
    try {
      const [appRes, usersRes, srvRes, cfgRes] = await Promise.all([
        fetch(API_URL + "/appointments?specialistId=" + specialistId),
        fetch(API_URL + "/auth/users"),
        fetch(API_URL + "/appointments/services"),
        fetch(API_URL + "/appointments/schedule-config"),
      ]);

      if (appRes.ok) setAppointments(await appRes.json());
      if (usersRes.ok) {
        const allUsers = await usersRes.json();
        setClients(allUsers.filter((u: { role: string }) => u.role === "CLIENT"));
        const me = allUsers.find((u: { id: string }) => u.id === specialistId);
        if (me?.breakHours) setBreakHours(me.breakHours);
      }
      if (srvRes.ok) {
        const srvs: StudioService[] = await srvRes.json();
        setServices(srvs);
        const firstSrv = srvs.at(0);
        if (firstSrv && !selectedServiceName) {
          setSelectedServiceName(firstSrv.name);
        }
      }
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        setPromoRates({
          full: cfg.fullMoonDiscountPct ?? 40,
          twin: cfg.twinMoonDiscountPct ?? 10,
          bday: cfg.birthdayDiscountPct ?? 20,
        });
        if (cfg?.openHour && cfg?.closeHour) {
          const startH = parseInt(cfg.openHour.split(":").at(0) || "9", 10);
          const endH = parseInt(cfg.closeHour.split(":").at(0) || "19", 10);
          const hrs: string[] = [];
          for (let hIdx = startH; hIdx < endH; hIdx++) hrs.push((hIdx < 10 ? "0" : "") + hIdx + ":00");
          if (hrs.length > 0) setStudioHours(hrs);
        }
      }
    } catch {
      setMsg({ type: "err", text: "Error al sincronizar datos del estudio." });
    }
  };

  useEffect(() => {
    loadData();
  }, [specialistId]);

  const isSlotTooSoonOrPast = (dateStr: string, hourStr: string) => {
    const slotDate = new Date(dateStr + "T" + hourStr + ":00-05:00");
    const minAllowed = new Date(Date.now() + 60 * 60 * 1000);
    return slotDate.getTime() < minAllowed.getTime();
  };

  const toggleBreakHour = async (hour: string) => {
    const nextBreaks = breakHours.includes(hour) ? breakHours.filter((x) => x !== hour) : [...breakHours, hour];
    setBreakHours(nextBreaks);
    await fetch(API_URL + "/auth/users/" + specialistId + "/breaks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ breakHours: nextBreaks }),
    });
    setMsg({
      type: "ok",
      text: breakHours.includes(hour) ? "Bloque " + hour + " habilitado." : "Hora de descanso marcada a las " + hour + ".",
    });
  };

  const handleBookFromCalendar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlotModal || !selectedClientId || !selectedServiceName) return;

    if (isSlotTooSoonOrPast(calendarDate, activeSlotModal)) {
      setMsg({ type: "err", text: "No puedes agendar en fechas pasadas ni con menos de 1 hora de anticipación." });
      setActiveSlotModal(null);
      return;
    }

    const res = await fetch(API_URL + "/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: selectedClientId,
        specialistId,
        serviceName: selectedServiceName,
        date: calendarDate,
        time: activeSlotModal,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: data.message || "No se pudo agendar la cita." });
      setActiveSlotModal(null);
      return;
    }
    setMsg({ type: "ok", text: "Cita agendada y notificación enviada a la clienta para el " + calendarDate + " a las " + activeSlotModal + "." });
    setActiveSlotModal(null);
    loadData();
  };

  const handleRescheduleToSlot = async (newHour: string) => {
    if (!rescheduleAppId) return;
    const res = await fetch(API_URL + "/appointments/" + rescheduleAppId + "/reschedule", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: calendarDate, time: newHour }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: data.message || "No fue posible reagendar la cita." });
      setRescheduleAppId(null);
      return;
    }
    setMsg({ type: "ok", text: "Cita reagendada al bloque de las " + newHour + " y clienta notificada." });
    setRescheduleAppId(null);
    loadData();
  };

  const handleConfirmCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutApp) return;
    const res = await fetch(API_URL + "/appointments/" + checkoutApp.id + "/complete", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ promoType: selectedPromo }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: data.message || "No se pudo procesar el cobro." });
      setCheckoutApp(null);
      return;
    }
    setMsg({ type: "ok", text: "Pago cobrado y fase lunar sellada para " + checkoutApp.client.fullName + "." });
    setCheckoutApp(null);
    setSelectedPromo("NONE");
    loadData();
  };

  const completedApps = appointments.filter((a) => a.status === "COMPLETED");
  const totalBilled = completedApps.reduce((sum, a) => sum + Number(a.finalPrice), 0);
  const myEarnings = totalBilled * (commissionPct / 100);
  const dayAppointments = appointments.filter((a) => a.status !== "CANCELLED" && a.startTime.startsWith(calendarDate));
  const chosenServiceObj = services.find((s) => s.name === selectedServiceName);
  const freeCount = studioHours.filter((hr) => !dayAppointments.some((a) => a.startTime.slice(11, 16) === hr) && !breakHours.includes(hr)).length;

  return h(
    "div",
    { className: "space-y-8" },
    h(
      "div",
      { className: "grid gap-4 rounded-3xl border border-moon-gold/50 bg-moon-card p-6 shadow-xl sm:grid-cols-12 sm:items-center" },
      h(
        "div",
        { className: "sm:col-span-5" },
        h("span", { className: "text-[11px] tracking-[0.25em] text-moon-goldLight uppercase" }, "Panel de Estilista"),
        h("h2", { className: "font-serif text-3xl text-moon-cream" }, specialistName),
        h("p", { className: "mt-1 text-xs text-moon-cream/80" }, "Comisión asignada por administración: " + commissionPct + "%.")
      ),
      h(
        "div",
        { className: "grid grid-cols-3 gap-3 sm:col-span-7" },
        h("div", { className: "rounded-2xl border border-moon-gold/40 bg-moon-bg/85 p-3.5 text-center" }, h("span", { className: "block text-[10px] text-moon-cream/75 uppercase" }, "Pagos Clientas"), h("span", { className: "font-serif text-lg font-bold text-moon-cream" }, "$" + totalBilled.toLocaleString("es-CO"))),
        h("div", { className: "rounded-2xl border border-moon-gold/40 bg-moon-bg/85 p-3.5 text-center" }, h("span", { className: "block text-[10px] text-moon-cream/75 uppercase" }, "Tu Porcentaje"), h("span", { className: "font-serif text-lg font-bold text-moon-goldLight" }, commissionPct + "%")),
        h("div", { className: "rounded-2xl border border-moon-goldLight/60 bg-moon-sage/75 p-3.5 text-center" }, h("span", { className: "block text-[10px] text-moon-cream/90 uppercase" }, "Tu Ganancia"), h("span", { className: "font-serif text-lg font-bold text-moon-goldLight" }, "$" + myEarnings.toLocaleString("es-CO")))
      )
    ),
    h(
      "div",
      { className: "flex flex-wrap gap-2" },
      h(
        "button",
        {
          type: "button",
          onClick: () => setActiveTab("AGENDA"),
className: activeTab === "AGENDA" ? "rounded-full bg-moon-gold px-5 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-card px-5 py-2 text-xs text-moon-cream",
},
"Agenda del Día"
),
h(
"button",
{
type: "button",
onClick: () => setActiveTab("HISTORIAL"),
className: activeTab === "HISTORIAL" ? "rounded-full bg-moon-gold px-5 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-card px-5 py-2 text-xs text-moon-cream",
},
"Historial de Clientas Atendidas (" + completedApps.length + ")"
)
),
msg &&
h(
"div",
{
className:
msg.type === "err"
? "flex items-center justify-between rounded-2xl border border-red-300/60 bg-red-950/75 px-5 py-3 text-xs text-red-100"
: "flex items-center justify-between rounded-2xl border border-moon-goldLight/60 bg-moon-sage/80 px-5 py-3 text-xs text-moon-cream",
},
h("span", null, msg.text),
h("button", { onClick: () => setMsg(null), className: "font-bold text-moon-goldLight" }, "✕")
),
activeTab === "HISTORIAL" &&
h(
"section",
{ className: "space-y-4 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 shadow-xl" },
h(
"div",
null,
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Historial de Clientas Atendidas"),
h("p", { className: "text-xs text-moon-cream/80" }, "Detalle de servicios cobrados, fases lunares selladas, tu ganancia por atención y calificación recibida.")
),
completedApps.length === 0
? h("p", { className: "py-8 text-center text-xs text-moon-cream/75" }, "Aún no tienes atenciones cobradas en tu historial.")
: h(
"div",
{ className: "space-y-3" },
completedApps.map((app) => {
const earned = Number(app.finalPrice) * (commissionPct / 100);
return h(
"div",
{ key: app.id, className: "flex flex-col justify-between gap-3 rounded-2xl border border-moon-gold/35 bg-moon-bg/85 p-4 text-xs sm:flex-row sm:items-center" },
h(
"div",
null,
h("span", { className: "font-semibold text-moon-goldLight" }, new Date(app.startTime).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })),
h("h4", { className: "font-serif text-lg text-moon-cream" }, app.client.fullName + " · " + (app.service?.name || "Servicio Moon Nails")),
h("p", { className: "text-moon-cream/80" }, "Racha lunar: " + app.client.loyaltyStamps + "/10 Lunas" + (app.promoName ? " · Promo: " + app.promoName : ""))
),
h(
"div",
{ className: "flex flex-col items-end gap-1" },
h("span", { className: "text-moon-cream/80" }, "Cobrado: $" + Number(app.finalPrice).toLocaleString("es-CO")),
h("strong", { className: "text-sm text-moon-goldLight" }, "Tu Ganancia (" + commissionPct + "%): $" + earned.toLocaleString("es-CO")),
h("span", { className: "text-amber-300" }, app.rating ? "Calificación: " + "★".repeat(app.rating) + " (" + app.rating + "/5)" : "Sin calificar aún")
)
);
})
)
),
activeTab === "AGENDA" &&
h(
"section",
{ className: "rounded-3xl border border-moon-gold/45 bg-moon-card p-6 shadow-xl" },
h(
"div",
{ className: "flex flex-col justify-between gap-4 border-b border-moon-gold/25 pb-4 sm:flex-row sm:items-center" },
h(
"div",
null,
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Agenda del Día (" + freeCount + " bloques libres · " + dayAppointments.length + " reservados)"),
h("p", { className: "text-xs text-moon-cream/80" }, "Diferencia visual entre bloques libres, citas reservadas y descansos.")
),
h("input", {
type: "date",
value: calendarDate,
onChange: (e: InputChange) => setCalendarDate(e.target.value),
className: "rounded-xl border border-moon-gold/50 bg-moon-bg px-3.5 py-2 text-xs font-semibold text-moon-cream",
})
),
rescheduleAppId &&
h(
"div",
{ className: "mt-4 flex items-center justify-between rounded-xl border border-amber-300/60 bg-amber-950/60 px-4 py-2.5 text-xs text-amber-100" },
h("span", null, "Selecciona un bloque libre abajo para mover la cita seleccionada."),
h("button", { onClick: () => setRescheduleAppId(null), className: "underline" }, "Cancelar")
),
h(
"div",
{ className: "mt-5 grid gap-2.5 sm:grid-cols-2" },
studioHours.map((hour) => {
const bookedApp = dayAppointments.find((a) => a.startTime.slice(11, 16) === hour);
const isBreak = breakHours.includes(hour);
return h(
"div",
{
key: hour,
className: bookedApp
? "flex items-center justify-between rounded-2xl border border-moon-goldLight bg-moon-sage/65 p-3.5 text-xs"
: isBreak
? "flex items-center justify-between rounded-2xl border border-red-300/40 bg-black/25 p-3.5 text-xs"
: "flex items-center justify-between rounded-2xl border border-emerald-300/35 bg-moon-bg/80 p-3.5 text-xs",
},
h(
"div",
null,
h(
"div",
{ className: "flex items-center gap-2" },
h("span", { className: "font-bold text-moon-goldLight" }, hour),
h(
"span",
{
className: bookedApp
? "rounded-full bg-moon-gold px-2 py-0.5 text-[10px] font-bold text-moon-card"
: isBreak
? "rounded-full bg-red-900/70 px-2 py-0.5 text-[10px] text-red-100"
: "rounded-full bg-emerald-900/70 px-2 py-0.5 text-[10px] text-emerald-200",
},
bookedApp ? "RESERVADO" : isBreak ? "DESCANSO" : "DISPONIBLE"
)
),
bookedApp
? h(
"div",
{ className: "mt-1" },
h("strong", { className: "block text-moon-cream" }, bookedApp.client.fullName + " (" + bookedApp.client.loyaltyStamps + "/10 Lunas)"),
h("span", { className: "text-[11px] text-moon-cream/85" }, (bookedApp.service?.name || "Servicio") + " · $" + Number(bookedApp.finalPrice).toLocaleString("es-CO"))
)
: h("span", { className: "mt-1 block text-moon-cream/65" }, isBreak ? "Horario bloqueado por descanso" : "Listo para agendar clienta")
),
h(
"div",
{ className: "flex flex-wrap gap-1.5" },
bookedApp
? [
bookedApp.status === "CONFIRMED" &&
h(
"button",
{ key: "re", type: "button", onClick: () => setRescheduleAppId(bookedApp.id), className: "rounded-full border border-moon-goldLight/60 px-3 py-1 text-[11px] text-moon-goldLight hover:bg-moon-card" },
"Reagendar"
),
bookedApp.status === "CONFIRMED" &&
h(
"button",
{
key: "co",
type: "button",
onClick: () => {
setCheckoutApp(bookedApp);
setSelectedPromo(bookedApp.client.loyaltyStamps >= 10 ? "FULL_MOON" : "NONE");
},
className: "rounded-full bg-moon-gold px-3 py-1 text-[11px] font-semibold text-moon-card hover:bg-moon-goldLight",
},
"Cobrar y Sellar"
),
bookedApp.status === "COMPLETED" && h("span", { key: "ok", className: "rounded-full bg-moon-card px-3 py-1 text-[11px] text-moon-goldLight" }, "Pagada ✓"),
]
: isBreak
? h("button", { type: "button", onClick: () => toggleBreakHour(hour), className: "rounded-full border border-moon-gold/40 px-3 py-1 text-[11px] text-moon-cream/85 hover:border-moon-goldLight" }, "Quitar Descanso")
: rescheduleAppId
? h("button", { type: "button", onClick: () => handleRescheduleToSlot(hour), className: "rounded-full bg-amber-300 px-3.5 py-1 text-[11px] font-bold text-moon-card" }, "Mover Aquí")
: [
h(
"button",
{
key: "ag",
type: "button",
onClick: () => {
setActiveSlotModal(hour);
const firstClient = clients.at(0);
if (firstClient) setSelectedClientId(firstClient.id);
},
className: "rounded-full bg-moon-gold px-3 py-1 text-[11px] font-semibold text-moon-card hover:bg-moon-goldLight",
},
"+ Agendar"
),
h("button", { key: "br", type: "button", onClick: () => toggleBreakHour(hour), className: "rounded-full border border-moon-gold/35 px-2.5 py-1 text-[11px] text-moon-cream/75 hover:text-red-200" }, "Descanso"),
]
)
);
})
)
),
checkoutApp &&
h(
"div",
{ className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" },
h(
"form",
{ onSubmit: handleConfirmCheckout, className: "w-full max-w-md space-y-4 rounded-3xl border border-moon-gold/60 bg-moon-card p-6 text-xs shadow-2xl" },
h("h4", { className: "font-serif text-2xl text-moon-goldLight" }, "Cobrar y Aplicar Promoción"),
h("p", { className: "text-moon-cream/85" }, "Clienta: " + checkoutApp.client.fullName + " (Lunas actuales: " + checkoutApp.client.loyaltyStamps + "/10)"),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "Selecciona Promoción Aplicable"),
h(
"select",
{
value: selectedPromo,
onChange: (e: InputChange) => setSelectedPromo(e.target.value as "NONE" | "FULL_MOON" | "TWIN_MOON" | "BIRTHDAY"),
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3 py-2.5 text-moon-cream",
},
h("option", { value: "NONE" }, "Sin descuento (Tarifa completa 100%)"),
h("option", { value: "FULL_MOON" }, "🌕 Luna Llena (-" + promoRates.full + "%)"),
h("option", { value: "TWIN_MOON" }, "☾☽ Luna Gemela (-" + promoRates.twin + "%)"),
h("option", { value: "BIRTHDAY" }, "✨ Mes de Cumpleaños (-" + promoRates.bday + "%)")
)
),
h(
"div",
{ className: "flex justify-end gap-2 pt-2" },
h("button", { type: "button", onClick: () => setCheckoutApp(null), className: "rounded-full border border-moon-gold/40 px-4 py-2 text-moon-cream" }, "Cancelar"),
h("button", { type: "submit", className: "rounded-full bg-moon-gold px-5 py-2 font-semibold text-moon-card" }, "Confirmar Cobro y Sellar Luna")
)
)
),
activeSlotModal &&
h(
"div",
{ className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" },
h(
"form",
{ onSubmit: handleBookFromCalendar, className: "w-full max-w-md space-y-4 rounded-3xl border border-moon-gold/60 bg-moon-card p-6 text-xs shadow-2xl" },
h("h4", { className: "font-serif text-2xl text-moon-goldLight" }, "Agendar a las " + activeSlotModal + " (" + calendarDate + ")"),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "Clienta *"),
h(
"select",
{
value: selectedClientId,
onChange: (e: InputChange) => setSelectedClientId(e.target.value),
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3 py-2 text-moon-cream",
},
clients.map((c) => h("option", { key: c.id, value: c.id }, c.fullName + " (" + (c.phone || "Sin teléfono") + ")"))
)
),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "Servicio Oficial del Spa *"),
h(
"select",
{
value: selectedServiceName,
onChange: (e: InputChange) => setSelectedServiceName(e.target.value),
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3 py-2 text-moon-cream",
},
services.map((s) => h("option", { key: s.id, value: s.name }, s.name + " (" + s.durationMin + " min)"))
)
),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-goldLight" }, "Valor del Servicio (Solo lectura - Fijado por Administración)"),
h("input", {
type: "text",
readOnly: true,
value: chosenServiceObj ? "$" + Number(chosenServiceObj.price).toLocaleString("es-CO") + " COP" : "$0",
className: "w-full cursor-not-allowed rounded-xl border border-moon-gold/25 bg-black/30 px-3 py-2 font-semibold text-moon-goldLight",
})
),
h(
"div",
{ className: "flex justify-end gap-2 pt-2" },
h("button", { type: "button", onClick: () => setActiveSlotModal(null), className: "rounded-full border border-moon-gold/40 px-4 py-2 text-moon-cream" }, "Cancelar"),
h("button", { type: "submit", className: "rounded-full bg-moon-gold px-5 py-2 font-semibold text-moon-card" }, "Guardar Cita y Notificar")
)
)
)
);
}
