"use client";
import React, { useState, useEffect } from "react";

const h = React.createElement;

interface ServiceItem {
  id: string;
  name: string;
  durationMin: number;
  price: number;
}

interface SpecialistUser {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  breakHours: string[];
}

export function BookingExperience({ clientId, onBooked }: { clientId?: string; onBooked?: () => void }) {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [specialists, setSpecialists] = useState<SpecialistUser[]>([]);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedSpecialist, setSelectedSpecialist] = useState<SpecialistUser | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T").at(0) || "");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>(["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"]);
  const [toleranceIn, setToleranceIn] = useState(15);
  const [toleranceOut, setToleranceOut] = useState(15);
  const [busySlots, setBusySlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  useEffect(() => {
    fetch(API_URL + "/appointments/services")
      .then((r) => r.json())
      .then((data: ServiceItem[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setServices(data);
          setSelectedService(data.at(0) || null);
        }
      })
      .catch(() => {});

    fetch(API_URL + "/auth/users?role=SPECIALIST")
      .then((r) => r.json())
      .then((data: SpecialistUser[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setSpecialists(data);
          setSelectedSpecialist(data.at(0) || null);
        }
      })
      .catch(() => {});

    fetch(API_URL + "/appointments/schedule-config")
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg?.toleranceMinutes !== undefined) setToleranceIn(cfg.toleranceMinutes);
        if (cfg?.exitToleranceMinutes !== undefined) setToleranceOut(cfg.exitToleranceMinutes);
        if (cfg?.openHour && cfg?.closeHour) {
          const startH = parseInt(cfg.openHour.split(":").at(0) || "9", 10);
          const endH = parseInt(cfg.closeHour.split(":").at(0) || "19", 10);
          const generated: string[] = [];
          for (let hIdx = startH; hIdx < endH; hIdx++) {
            generated.push((hIdx < 10 ? "0" : "") + hIdx + ":00");
          }
          if (generated.length > 0) setSlots(generated);
        }
      })
      .catch(() => {});
  }, [API_URL]);

  useEffect(() => {
    if (!selectedSpecialist || !selectedDate) return;
    fetch(API_URL + "/appointments?specialistId=" + selectedSpecialist.id)
      .then((r) => r.json())
      .then((apps) => {
        if (Array.isArray(apps)) {
          const occupied = apps
            .filter((a: { status: string; startTime: string }) => a.status !== "CANCELLED" && a.startTime.startsWith(selectedDate))
            .map((a: { startTime: string }) => a.startTime.slice(11, 16));
          setBusySlots(occupied);
        }
      })
      .catch(() => {});
  }, [selectedSpecialist, selectedDate, API_URL]);

  const handleConfirm = async () => {
    if (!selectedSlot || !selectedSpecialist || !selectedService || !clientId) {
      setFeedback({ type: "err", text: "Selecciona una especialista y un horario disponible." });
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(API_URL + "/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          specialistId: selectedSpecialist.id,
          serviceName: selectedService.name,
          date: selectedDate,
          time: selectedSlot,
          finalPrice: selectedService.price,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.message || "No se pudo realizar la reserva." });
        return;
      }
      setFeedback({
        type: "ok",
        text: "¡Cita confirmada con " + selectedSpecialist.fullName + " el " + selectedDate + " a las " + selectedSlot + "!",
      });
      setSelectedSlot(null);
      if (onBooked) onBooked();
    } catch {
      setFeedback({ type: "err", text: "Error de conexión al guardar la reserva." });
    } finally {
      setLoading(false);
    }
  };

  return h(
    "div",
    { className: "grid gap-6 lg:grid-cols-12" },
    h(
      "div",
      { className: "space-y-6 lg:col-span-8" },
      h(
        "section",
        { className: "rounded-2xl border border-moon-gold/35 bg-moon-card p-5" },
        h("h3", { className: "font-serif text-xl text-moon-goldLight" }, "1. Elige tu Servicio"),
        h(
          "div",
          { className: "mt-3 grid gap-2.5 sm:grid-cols-2" },
          services.map((srv) =>
            h(
              "button",
              {
                key: srv.id,
                type: "button",
                onClick: () => setSelectedService(srv),
                className:
                  selectedService?.id === srv.id
                    ? "flex items-center justify-between rounded-xl border border-moon-goldLight bg-moon-sage/75 p-3.5 text-left shadow"
                    : "flex items-center justify-between rounded-xl border border-moon-gold/30 bg-moon-bg/70 p-3.5 text-left hover:border-moon-gold",
              },
              h("div", null, h("span", { className: "block text-sm font-medium text-moon-cream" }, srv.name), h("span", { className: "text-[11px] text-moon-cream/70" }, srv.durationMin + " min")),
              h("span", { className: "text-xs font-semibold text-moon-goldLight" }, "$" + Number(srv.price).toLocaleString("es-CO"))
            )
          )
        )
      ),
      h(
        "section",
        { className: "rounded-2xl border border-moon-gold/35 bg-moon-card p-5" },
        h("h3", { className: "font-serif text-xl text-moon-goldLight" }, "2. Elige tu Especialista"),
        specialists.length === 0
          ? h("p", { className: "mt-2 text-xs text-moon-cream/75" }, "Aún no hay estilistas activas.")
          : h(
              "div",
              { className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3" },
              specialists.map((sp) =>
                h(
                  "button",
                  {
                    key: sp.id,
                    type: "button",
                    onClick: () => { setSelectedSpecialist(sp); setSelectedSlot(null); },
                    className:
                      selectedSpecialist?.id === sp.id
                        ? "flex flex-col items-center rounded-2xl border border-moon-goldLight bg-moon-sage/75 p-4 text-center shadow-md"
                        : "flex flex-col items-center rounded-2xl border border-moon-gold/30 bg-moon-bg/70 p-4 text-center hover:border-moon-gold",
                  },
                  h("img", { src: sp.avatarUrl || "/moon-logo-hero.png", alt: sp.fullName, className: "h-16 w-16 rounded-full border-2 border-moon-goldLight object-cover shadow" }),
                  h("span", { className: "mt-2 text-xs font-semibold text-moon-cream" }, sp.fullName),
                  h("span", { className: "mt-0.5 text-[11px] text-moon-goldLight" }, "★ Especialista")
                )
              )
            )
      ),
      h(
        "section",
        { className: "rounded-2xl border border-moon-gold/35 bg-moon-card p-5" },
        h(
          "div",
          { className: "flex flex-col justify-between gap-3 sm:flex-row sm:items-center" },
          h(
            "div",
            null,
            h("h3", { className: "font-serif text-xl text-moon-goldLight" }, "3. Fecha y Bloques Disponibles"),
            h("p", { className: "text-[11px] text-moon-cream/75" }, "Máximo 1 reserva por día · Tolerancia entrada: " + toleranceIn + " min · Tolerancia salida: " + toleranceOut + " min.")
          ),
          h("input", {
            type: "date",
            value: selectedDate,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setSelectedDate(e.target.value); setSelectedSlot(null); },
            className: "rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-xs text-moon-cream",
          })
        ),
        h(
          "div",
          { className: "mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5" },
          slots.map((slot) => {
            const isBreak = selectedSpecialist?.breakHours?.includes(slot);
            const isBusy = busySlots.includes(slot);
            const isTooSoon = new Date(selectedDate + "T" + slot + ":00-05:00").getTime() < Date.now() + 60 * 60 * 1000;
            const disabled = Boolean(isBreak || isBusy || isTooSoon);
            return h(
              "button",
              {
                key: slot,
                type: "button",
                disabled,
                onClick: () => setSelectedSlot(slot),
                className: disabled
                  ? "cursor-not-allowed rounded-xl border border-moon-gold/15 bg-black/25 py-2.5 text-xs font-semibold text-moon-cream/35 line-through"
                  : selectedSlot === slot
                  ? "rounded-xl border border-moon-goldLight bg-moon-gold py-2.5 text-xs font-semibold text-moon-card shadow"
: "rounded-xl border border-moon-gold/35 bg-moon-bg/80 py-2.5 text-xs font-semibold text-moon-cream hover:border-moon-goldLight",
},
slot + (isBreak ? " (Descanso)" : isBusy ? " (Ocupado)" : isTooSoon ? " (No disp.)" : "")
);
})
)
)
),
h(
"aside",
{ className: "lg:col-span-4" },
h(
"div",
{ className: "sticky top-24 space-y-4 rounded-2xl border border-moon-gold/50 bg-moon-card p-5 shadow-xl" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Resumen de Cita"),
h(
"div",
{ className: "space-y-2 border-y border-moon-gold/25 py-3 text-xs" },
h("p", null, h("strong", null, "Servicio: "), selectedService?.name || "Cargando..."),
h("p", null, h("strong", null, "Especialista: "), selectedSpecialist?.fullName || "Por asignar"),
h("p", null, h("strong", null, "Fecha y Hora: "), selectedSlot ? selectedDate + " · " + selectedSlot : "Selecciona bloque"),
h("p", { className: "text-[11px] text-moon-goldLight" }, "* Los descuentos de promociones vigentes se validan directamente en el estudio al cobrar tu atención.")
),
h(
"div",
{ className: "flex items-center justify-between pt-1" },
h("span", { className: "text-xs text-moon-cream/85" }, "Tarifa base:"),
h("span", { className: "font-serif text-2xl font-bold text-moon-goldLight" }, "$" + Number(selectedService?.price || 0).toLocaleString("es-CO"))
),
feedback &&
h(
"div",
{
className:
feedback.type === "err"
? "rounded-xl border border-red-300/60 bg-red-950/75 p-3 text-center text-xs text-red-100"
: "rounded-xl border border-moon-goldLight/60 bg-moon-sage/75 p-3 text-center text-xs text-moon-cream",
},
feedback.text
),
h(
"button",
{
type: "button",
disabled: !selectedSlot || !selectedSpecialist || loading,
onClick: handleConfirm,
className: "w-full rounded-full bg-moon-gold py-3 text-xs font-bold tracking-wider text-moon-card uppercase hover:bg-moon-goldLight disabled:opacity-45",
},
loading ? "Reservando..." : "Confirmar Reserva"
)
)
)
);
}

