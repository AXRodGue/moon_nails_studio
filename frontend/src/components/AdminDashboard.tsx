"use client";
import React, { useState, useEffect } from "react";

const h = React.createElement;
type InputChange = React.ChangeEvent<HTMLInputElement & HTMLSelectElement>;

interface RegisteredUser {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: "ADMIN" | "SPECIALIST" | "CLIENT";
  loyaltyStamps: number;
  commissionPct: number;
  isActive: boolean;
  avatarUrl: string | null;
}

interface StudioService {
  id: string;
  name: string;
  durationMin: number;
  price: number;
  isActive: boolean;
}

interface AdminAppointment {
  id: string;
  startTime: string;
  status: string;
  finalPrice: number;
  promoName?: string | null;
  rating: number | null;
  specialistId: string;
  client: { id: string; fullName: string; phone: string | null; loyaltyStamps: number };
  specialist: { id: string; fullName: string; commissionPct?: number };
  service?: { name: string };
}

interface AuditItem {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetName: string;
  note: string;
  createdAt: string;
}

export function AdminDashboard({
  onSelectPreviewUser,
  onConfigUpdated,
}: {
  onSelectPreviewUser?: (u: { id: string; fullName: string; role: "SPECIALIST" | "CLIENT"; loyaltyStamps?: number; commissionPct?: number }) => void;
  onConfigUpdated?: () => void;
}) {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [services, setServices] = useState<StudioService[]>([]);
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
  const [selectedSpecialistFilter, setSelectedSpecialistFilter] = useState<string>("ALL");

  const [openHour, setOpenHour] = useState("09:00");
  const [closeHour, setCloseHour] = useState("19:00");
  const [tolIn, setTolIn] = useState("15");
  const [tolOut, setTolOut] = useState("15");
  const [fullMoonPct, setFullMoonPct] = useState("40");
  const [twinMoonPct, setTwinMoonPct] = useState("10");
  const [birthdayPct, setBirthdayPct] = useState("20");
  const [instagramUrl, setInstagramUrl] = useState("https://instagram.com");
  const [facebookUrl, setFacebookUrl] = useState("https://facebook.com");
  const [tiktokUrl, setTiktokUrl] = useState("https://tiktok.com");
  const [whatsappUrl, setWhatsappUrl] = useState("https://wa.me");
  const [configNote, setConfigNote] = useState("Actualización de parámetros del estudio");

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPass, setNewPass] = useState("Moon2026*");
  const [newRole, setNewRole] = useState<"SPECIALIST" | "CLIENT" | "ADMIN">("SPECIALIST");
  const [newComm, setNewComm] = useState("50");
  const [newAvatar, setNewAvatar] = useState<string | null>(null);

  const [userAuditNote, setUserAuditNote] = useState("");
  const [srvName, setSrvName] = useState("");
  const [srvDur, setSrvDur] = useState("60");
  const [srvPrice, setSrvPrice] = useState("");
  const [srvNote, setSrvNote] = useState("Creación de servicio en catálogo");

  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  const showAlert = (type: "ok" | "err", text: string) => {
    setMsg({ type, text });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadAll = async () => {
    try {
      const [uRes, sRes, aRes, cRes, logRes] = await Promise.all([
        fetch(API_URL + "/auth/users"),
        fetch(API_URL + "/appointments/services?includeInactive=true"),
        fetch(API_URL + "/appointments"),
        fetch(API_URL + "/appointments/schedule-config"),
        fetch(API_URL + "/appointments/audit-logs"),
      ]);
      if (uRes.ok) setUsers(await uRes.json());
      if (sRes.ok) setServices(await sRes.json());
      if (aRes.ok) setAppointments(await aRes.json());
      if (logRes.ok) setAuditLogs(await logRes.json());
      if (cRes.ok) {
        const cfg = await cRes.json();
        if (cfg.openHour) setOpenHour(cfg.openHour);
        if (cfg.closeHour) setCloseHour(cfg.closeHour);
        if (cfg.toleranceMinutes !== undefined) setTolIn(String(cfg.toleranceMinutes));
        if (cfg.exitToleranceMinutes !== undefined) setTolOut(String(cfg.exitToleranceMinutes));
        if (cfg.fullMoonDiscountPct !== undefined) setFullMoonPct(String(cfg.fullMoonDiscountPct));
        if (cfg.twinMoonDiscountPct !== undefined) setTwinMoonPct(String(cfg.twinMoonDiscountPct));
        if (cfg.birthdayDiscountPct !== undefined) setBirthdayPct(String(cfg.birthdayDiscountPct));
        if (cfg.instagramUrl !== undefined) setInstagramUrl(cfg.instagramUrl);
        if (cfg.facebookUrl !== undefined) setFacebookUrl(cfg.facebookUrl);
        if (cfg.tiktokUrl !== undefined) setTiktokUrl(cfg.tiktokUrl);
        if (cfg.whatsappUrl !== undefined) setWhatsappUrl(cfg.whatsappUrl);
      }
    } catch {
      showAlert("err", "No se pudo conectar con el servidor para cargar los datos.");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      showAlert("err", "El nombre completo y el correo electrónico son obligatorios.");
      return;
    }
    if (newPhone.trim() && !/^\d{7,15}$/.test(newPhone.trim())) {
      showAlert("err", "El teléfono debe contener únicamente números (entre 7 y 15 dígitos).");
      return;
    }
    try {
      const res = await fetch(API_URL + "/auth/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newName.trim(),
          email: newEmail.trim(),
          phone: newPhone.trim() || null,
          password: newPass,
          role: newRole,
          commissionPct: newRole === "SPECIALIST" ? Number(newComm) : 0,
          avatarUrl: newAvatar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showAlert("err", data.message || "Error al crear el usuario.");
        return;
      }
      showAlert("ok", "¡Usuario " + newName + " (" + (newRole === "SPECIALIST" ? "Estilista" : "Clienta") + ") registrado con éxito!");
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewAvatar(null);
      await loadAll();
    } catch {
      showAlert("err", "Error de red al intentar registrar el usuario.");
    }
  };

  const handleUpdateCommission = async (id: string, pct: number) => {
    try {
      const res = await fetch(API_URL + "/auth/users/" + id + "/admin-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commissionPct: pct,
          note: userAuditNote.trim() || "Ajuste de porcentaje de comisión a " + pct + "%",
          actorName: "Administradora",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showAlert("err", data.message || "No se pudo actualizar la comisión.");
        return;
      }
      showAlert("ok", "Porcentaje de comisión actualizado al " + pct + "%.");
      await loadAll();
    } catch {
      showAlert("err", "Error de conexión al actualizar la comisión.");
    }
  };

  const handleToggleUserStatus = async (u: RegisteredUser) => {
    if (!userAuditNote.trim()) {
      showAlert("err", "Escribe primero el motivo en la 'Nota de auditoría para usuarios' antes de habilitar o bloquear.");
      return;
    }
    const nextState = !u.isActive;
    try {
      const res = await fetch(API_URL + "/auth/users/" + u.id + "/admin-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: nextState,
          note: (nextState ? "[HABILITACIÓN] " : "[BLOQUEO] ") + userAuditNote.trim(),
          actorName: "Administradora",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showAlert("err", data.message || "No se pudo cambiar el estado del usuario.");
        return;
      }
      showAlert("ok", "Usuario " + u.fullName + (nextState ? " habilitado" : " bloqueado") + " con nota de auditoría registrada.");
      setUserAuditNote("");
      await loadAll();
    } catch {
      showAlert("err", "Error de red al actualizar el estado del usuario.");
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName.trim() || !srvPrice) {
      showAlert("err", "Ingresa el nombre del servicio y su tarifa en COP.");
      return;
    }
    try {
      const res = await fetch(API_URL + "/appointments/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: srvName.trim(),
          durationMin: Number(srvDur) || 60,
          price: Number(srvPrice),
          note: srvNote.trim() || "Nuevo servicio agregado por administración",
          actorName: "Administradora",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showAlert("err", data.message || "No se pudo crear el servicio.");
        return;
      }
      showAlert("ok", "Servicio '" + srvName + "' agregado al catálogo con éxito.");
      setSrvName("");
      setSrvPrice("");
      await loadAll();
    } catch {
      showAlert("err", "Error de red al guardar el servicio.");
    }
  };

const handleUpdateServicePrice = async (srv: StudioService, newPrice: number) => {
if (newPrice === Number(srv.price) || newPrice <= 0) return;
try {
const res = await fetch(API_URL + "/appointments/services/" + srv.id, {
method: "PATCH",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
price: newPrice,
note: "Actualización de tarifa de $" + srv.price + " a $" + newPrice,
actorName: "Administradora",
}),
});
const data = await res.json();
if (!res.ok) {
showAlert("err", data.message || "No se pudo actualizar la tarifa.");
return;
}
showAlert("ok", "Tarifa de '" + srv.name + "' actualizada a $" + newPrice.toLocaleString("es-CO") + ".");
await loadAll();
} catch {
showAlert("err", "Error de conexión al actualizar tarifa.");
}
};
const handleSaveConfig = async (e: React.FormEvent) => {
e.preventDefault();
try {
const res = await fetch(API_URL + "/appointments/schedule-config", {
method: "PATCH",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
openHour,
closeHour,
toleranceMinutes: Number(tolIn),
exitToleranceMinutes: Number(tolOut),
fullMoonDiscountPct: Number(fullMoonPct),
twinMoonDiscountPct: Number(twinMoonPct),
birthdayDiscountPct: Number(birthdayPct),
instagramUrl: instagramUrl.trim(),
facebookUrl: facebookUrl.trim(),
tiktokUrl: tiktokUrl.trim(),
whatsappUrl: whatsappUrl.trim(),
note: configNote.trim() || "Actualización de horarios, promociones y redes sociales",
actorName: "Administradora",
}),
});
const data = await res.json();
if (!res.ok) {
showAlert("err", data.message || "Error al guardar la configuración.");
return;
}
showAlert("ok", "¡Configuración de horarios, promociones y las 4 redes sociales guardada correctamente!");
await loadAll();
} catch {
showAlert("err", "Error de conexión al guardar la configuración.");
}
};
const specialists = users.filter((u) => u.role === "SPECIALIST");
const clients = users.filter((u) => u.role === "CLIENT");
const completedApps = appointments.filter((a) => a.status === "COMPLETED");
const totalBilled = completedApps.reduce((sum, a) => sum + Number(a.finalPrice), 0);
const totalCommissions = completedApps.reduce((sum, a) => {
const sp = specialists.find((s) => s.id === a.specialistId);
const pct = sp ? sp.commissionPct : 50;
return sum + Number(a.finalPrice) * (pct / 100);
}, 0);
const netStudioProfit = totalBilled - totalCommissions;
const filteredCompletedApps =
selectedSpecialistFilter === "ALL"
? completedApps
: completedApps.filter((a) => a.specialistId === selectedSpecialistFilter);
return h(
"div",
{ className: "space-y-8" },
msg &&
h(
"div",
{
className:
msg.type === "err"
? "flex items-center justify-between rounded-2xl border-2 border-red-400 bg-red-950/90 px-5 py-4 text-xs font-semibold text-red-100 shadow-lg"
: "flex items-center justify-between rounded-2xl border-2 border-moon-goldLight bg-moon-sage/95 px-5 py-4 text-xs font-semibold text-moon-cream shadow-lg",
},
h("span", null, (msg.type === "err" ? "⚠️ " : "✅ ") + msg.text),
h("button", { onClick: () => setMsg(null), className: "ml-4 rounded-full bg-black/30 px-2.5 py-1 font-bold text-moon-goldLight" }, "✕")
),
h(
"div",
{ className: "grid gap-4 sm:grid-cols-4" },
h("div", { className: "rounded-2xl border border-moon-gold/45 bg-moon-card p-5" }, h("span", { className: "text-[11px] text-moon-goldLight uppercase" }, "Ingresos Totales Cobrados"), h("p", { className: "mt-1 font-serif text-2xl font-bold text-moon-cream" }, "$" + totalBilled.toLocaleString("es-CO"))),
h("div", { className: "rounded-2xl border border-moon-gold/45 bg-moon-card p-5" }, h("span", { className: "text-[11px] text-moon-goldLight uppercase" }, "Pago a Estilistas"), h("p", { className: "mt-1 font-serif text-2xl font-bold text-amber-300" }, "$" + totalCommissions.toLocaleString("es-CO"))),
h("div", { className: "rounded-2xl border border-moon-goldLight/60 bg-moon-sage/75 p-5" }, h("span", { className: "text-[11px] text-moon-cream/90 uppercase" }, "Ganancia Neta Salón"), h("p", { className: "mt-1 font-serif text-2xl font-bold text-moon-goldLight" }, "$" + netStudioProfit.toLocaleString("es-CO"))),
h("div", { className: "rounded-2xl border border-moon-gold/45 bg-moon-card p-5" }, h("span", { className: "text-[11px] text-moon-goldLight uppercase" }, "Servicios Completados"), h("p", { className: "mt-1 font-serif text-2xl font-bold text-moon-cream" }, String(completedApps.length)))
),
h(
"section",
{ className: "space-y-4 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs shadow-xl" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Desglose Financiero por Estilista"),
specialists.length === 0
? h("p", { className: "text-moon-cream/75" }, "Aún no hay estilistas registradas.")
: h(
"div",
{ className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3" },
specialists.map((sp) => {
const spApps = completedApps.filter((a) => a.specialistId === sp.id);
const spGross = spApps.reduce((sum, a) => sum + Number(a.finalPrice), 0);
const spPay = spGross * (sp.commissionPct / 100);
const spStudio = spGross - spPay;
const rated = spApps.filter((a) => a.rating !== null);
const avgRating = rated.length > 0 ? (rated.reduce((sum, a) => sum + Number(a.rating), 0) / rated.length).toFixed(1) : "N/A";
return h(
"div",
{ key: sp.id, className: "space-y-2.5 rounded-2xl border border-moon-gold/40 bg-moon-bg/85 p-4" },
h(
"div",
{ className: "flex items-center justify-between" },
h(
"div",
{ className: "flex items-center gap-2.5" },
h("img", { src: sp.avatarUrl || "/moon-logo-hero.png", alt: sp.fullName, className: "h-10 w-10 rounded-full border border-moon-goldLight object-cover" }),
h("div", null, h("strong", { className: "block text-sm text-moon-cream" }, sp.fullName), h("span", { className: "text-[11px] text-moon-goldLight" }, spApps.length + " clientas · ★ " + avgRating))
),
onSelectPreviewUser &&
h(
"button",
{
type: "button",
onClick: () =>
onSelectPreviewUser({
id: sp.id,
fullName: sp.fullName,
role: "SPECIALIST",
commissionPct: sp.commissionPct,
}),
className: "rounded-full bg-moon-gold px-3 py-1 text-[11px] font-semibold text-moon-card hover:bg-moon-goldLight",
},
"Abrir Vista"
)
),
h(
"div",
{ className: "grid grid-cols-3 gap-2 border-t border-moon-gold/25 pt-2 text-center" },
h("div", null, h("span", { className: "block text-[10px] text-moon-cream/70" }, "Facturado"), h("strong", { className: "text-moon-cream" }, "$" + spGross.toLocaleString("es-CO"))),
h("div", null, h("span", { className: "block text-[10px] text-moon-cream/70" }, "Estilista (" + sp.commissionPct + "%)"), h("strong", { className: "text-amber-300" }, "$" + spPay.toLocaleString("es-CO"))),
h("div", null, h("span", { className: "block text-[10px] text-moon-cream/70" }, "Salón"), h("strong", { className: "text-moon-goldLight" }, "$" + spStudio.toLocaleString("es-CO")))
)
);
})
)
),
h(
"section",
{ className: "space-y-4 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs shadow-xl" },
h(
"div",
{ className: "flex flex-col justify-between gap-3 sm:flex-row sm:items-center" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Historial de Clientas Atendidas (" + filteredCompletedApps.length + ")"),
h(
"select",
{
value: selectedSpecialistFilter,
onChange: (e: InputChange) => setSelectedSpecialistFilter(e.target.value),
className: "rounded-xl border border-moon-gold/50 bg-moon-bg px-3.5 py-2 font-semibold text-moon-cream",
},
h("option", { value: "ALL" }, "Todas las Estilistas (" + completedApps.length + ")"),
specialists.map((sp) => h("option", { key: sp.id, value: sp.id }, sp.fullName))
)
),
filteredCompletedApps.length === 0
? h("p", { className: "py-4 text-center text-moon-cream/75" }, "No hay atenciones cobradas para este filtro.")
: h(
"div",
{ className: "space-y-2.5" },
filteredCompletedApps.map((app) => {
const sp = specialists.find((s) => s.id === app.specialistId);
const pct = sp ? sp.commissionPct : 50;
const spEarned = Number(app.finalPrice) * (pct / 100);
return h(
"div",
{ key: app.id, className: "flex flex-col justify-between gap-2 rounded-2xl border border-moon-gold/30 bg-moon-bg/85 p-3.5 sm:flex-row sm:items-center" },
h(
"div",
null,
h("span", { className: "font-semibold text-moon-goldLight" }, new Date(app.startTime).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" }) + " · Estilista: " + (app.specialist?.fullName || sp?.fullName || "Asignada")),
h("h4", { className: "font-serif text-base text-moon-cream" }, app.client.fullName + " — " + (app.service?.name || "Servicio Moon Nails")),
h("span", { className: "text-[11px] text-moon-cream/75" }, "Lunas: " + app.client.loyaltyStamps + "/10" + (app.promoName ? " · Promo: " + app.promoName : ""))
),
h(
"div",
{ className: "flex flex-col items-end gap-0.5" },
h("strong", { className: "text-moon-cream" }, "Total: $" + Number(app.finalPrice).toLocaleString("es-CO")),
h("span", { className: "text-moon-goldLight" }, "Estilista: $" + spEarned.toLocaleString("es-CO") + " · Salón: $" + (Number(app.finalPrice) - spEarned).toLocaleString("es-CO")),
h("span", { className: "text-amber-300" }, app.rating ? "★".repeat(app.rating) + " (" + app.rating + "/5)" : "Sin calificar")
)
);
})
)
),
h(
"div",
{ className: "grid gap-6 lg:grid-cols-12" },
h(
"form",
{ onSubmit: handleCreateUser, className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs lg:col-span-6" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Crear Estilista o Clienta"),
h("input", { type: "text", placeholder: "Nombre completo *", value: newName, onChange: (e: InputChange) => setNewName(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-3.5 py-2.5 text-moon-cream" }),
h(
"div",
{ className: "grid grid-cols-2 gap-3" },
h("input", { type: "email", placeholder: "Correo electrónico ", value: newEmail, onChange: (e: InputChange) => setNewEmail(e.target.value), className: "rounded-xl border border-moon-gold/40 bg-moon-bg px-3.5 py-2.5 text-moon-cream" }),
h("input", {
type: "tel",
inputMode: "numeric",
pattern:"[0-9]{7,15}",
maxLength: 15,
placeholder: "Celular (solo números)",
value: newPhone,
onChange: (e: InputChange) => setNewPhone(e.target.value.replace(/\D/g, "")),
className: "rounded-xl border border-moon-gold/40 bg-moon-bg px-3.5 py-2.5 text-moon-cream",
})
),
h(
"div",
{ className: "grid grid-cols-3 gap-3" },
h(
"select",
{ value: newRole, onChange: (e: InputChange) => setNewRole(e.target.value as "SPECIALIST" | "CLIENT" | "ADMIN"), className: "rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2.5 text-moon-cream" },
h("option", { value: "SPECIALIST" }, "Estilista"),
h("option", { value: "CLIENT" }, "Clienta"),`r`n            h("option", { value: "ADMIN" }, "Administrador")
),
h("input", { type: "text", placeholder: "Contraseña", value: newPass, onChange: (e: InputChange) => setNewPass(e.target.value), className: "rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2.5 text-moon-cream" }),
newRole === "SPECIALIST"
? h("input", { type: "number", min: 0, max: 100, placeholder: "% Comisión", value: newComm, onChange: (e: InputChange) => setNewComm(e.target.value), className: "rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2.5 text-moon-cream" })
: h("div", { className: "flex items-center justify-center rounded-xl border border-moon-gold/20 bg-black/20 text-moon-cream/60" }, "0/10 Lunas")
),
h(
"div",
{ className: "flex items-center justify-between gap-3 pt-1" },
h("input", { type: "file", accept: "image/*", onChange: handlePhotoUpload, className: "text-[11px] text-moon-cream/80" }),
h("button", { type: "submit", className: "rounded-full bg-moon-gold px-5 py-2.5 font-semibold text-moon-card hover:bg-moon-goldLight" }, "Crear Usuario")
)
),
h(
"form",
{ onSubmit: handleSaveConfig, className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs lg:col-span-6" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Horarios, Promociones y Redes Sociales"),
h(
"div",
{ className: "grid grid-cols-4 gap-2.5" },
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/75" }, "Apertura"), h("input", { type: "time", value: openHour, onChange: (e: InputChange) => setOpenHour(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/75" }, "Cierre"), h("input", { type: "time", value: closeHour, onChange: (e: InputChange) => setCloseHour(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/75" }, "Tol. Entrada (m)"), h("input", { type: "number", value: tolIn, onChange: (e: InputChange) => setTolIn(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/75" }, "Tol. Salida (m)"), h("input", { type: "number", value: tolOut, onChange: (e: InputChange) => setTolOut(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" }))
),
h(
"div",
{ className: "grid grid-cols-3 gap-2.5" },
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-goldLight" }, "🌕 Luna Llena (%)"), h("input", { type: "number", value: fullMoonPct, onChange: (e: InputChange) => setFullMoonPct(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-goldLight" }, "☾☽ Luna Gemela (%)"), h("input", { type: "number", value: twinMoonPct, onChange: (e: InputChange) => setTwinMoonPct(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-goldLight" }, "✨ Cumpleaños (%)"), h("input", { type: "number", value: birthdayPct, onChange: (e: InputChange) => setBirthdayPct(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2 text-moon-cream" }))
),
h(
"div",
{ className: "grid grid-cols-2 gap-2.5 border-t border-moon-gold/25 pt-2" },
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/85" }, "Ruta Instagram"), h("input", { type: "url", placeholder: "instagram.com...", value: instagramUrl, onChange: (e: InputChange) => setInstagramUrl(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/85" }, "Ruta Facebook"), h("input", { type: "url", placeholder: "facebook.com...", value: facebookUrl, onChange: (e: InputChange) => setFacebookUrl(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/85" }, "Ruta TikTok"), h("input", { type: "url", placeholder: "tiktok.com@...", value: tiktokUrl, onChange: (e: InputChange) => setTiktokUrl(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" })),
h("div", null, h("label", { className: "mb-1 block text-[11px] text-moon-cream/85" }, "Ruta WhatsApp"), h("input", { type: "url", placeholder: "wa.me...", value: whatsappUrl, onChange: (e: InputChange) => setWhatsappUrl(e.target.value), className: "w-full rounded-xl border border-moon-gold/40 bg-moon-bg px-2.5 py-2 text-moon-cream" }))
),
h(
"div",
{ className: "flex items-center gap-2 pt-1" },
h("input", { type: "text", placeholder: "Nota de auditoría *", value: configNote, onChange: (e: InputChange) => setConfigNote(e.target.value), className: "flex-1 rounded-xl border border-moon-gold/35 bg-moon-bg px-3 py-2 text-moon-cream" }),
h("button", { type: "submit", className: "rounded-full bg-moon-gold px-5 py-2.5 font-semibold text-moon-card hover:bg-moon-goldLight" }, "Guardar Configuración")
)
)
),
h(
"div",
{ className: "grid gap-6 lg:grid-cols-12" },
h(
"section",
{ className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs lg:col-span-6" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Equipo de Estilistas y Clientas (" + clients.length + " clientas)"),
h("input", {
type: "text",
placeholder: "Nota de auditoría para habilitar, bloquear o ajustar comisión *",
value: userAuditNote,
onChange: (e: InputChange) => setUserAuditNote(e.target.value),
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
}),
users.map((u) =>
h(
"div",
{
key: u.id,
className: u.isActive
? "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-moon-gold/30 bg-moon-bg/80 p-3"
: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-400/50 bg-red-950/35 p-3",
},
h(
"div",
{ className: "flex items-center gap-3" },
h("img", { src: u.avatarUrl || "/moon-logo-hero.png", alt: u.fullName, className: "h-10 w-10 rounded-full border border-moon-gold object-cover" }),
h(
"div",
null,
h("strong", { className: "block text-moon-cream" }, u.fullName + (u.isActive ? "" : " [BLOQUEADO]")),
h("span", { className: "text-[11px] text-moon-cream/70" }, u.role + " · " + (u.email || u.phone || "Sin contacto"))
)
),
h(
"div",
{ className: "flex flex-wrap items-center gap-2" },
u.role === "SPECIALIST" &&
h("input", {
type: "number",
min: 0,
max: 100,
defaultValue: u.commissionPct,
onBlur: (e: React.FocusEvent<HTMLInputElement>) => handleUpdateCommission(u.id, Number(e.target.value)),
className: "w-14 rounded-lg border border-moon-gold/40 bg-moon-card px-2 py-1 text-center text-moon-goldLight",
title: "Porcentaje de comisión",
}),
u.role !== "ADMIN" &&
h(
"button",
{
type: "button",
onClick: () => handleToggleUserStatus(u),
className: u.isActive
? "rounded-full border border-red-300/60 px-3 py-1 text-[11px] text-red-200 hover:bg-red-900/40"
: "rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500",
},
u.isActive ? "Bloquear" : "Habilitar"
),
u.role !== "ADMIN" &&
onSelectPreviewUser &&
h(
"button",
{
type: "button",
onClick: () =>
onSelectPreviewUser({
id: u.id,
fullName: u.fullName,
role: u.role as "SPECIALIST" | "CLIENT",
loyaltyStamps: u.loyaltyStamps,
commissionPct: u.commissionPct,
}),
className: "rounded-full border border-moon-goldLight/60 px-3 py-1 text-[11px] text-moon-goldLight hover:bg-moon-sage",
},
"Ver Portal"
)
)
)
)
),
h(
"section",
{ className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs lg:col-span-6" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Catálogo de Servicios y Tarifas"),
h(
"form",
{ onSubmit: handleCreateService, className: "grid grid-cols-12 gap-2" },
h("input", { type: "text", placeholder: "Nombre servicio *", value: srvName, onChange: (e: InputChange) => setSrvName(e.target.value), className: "col-span-5 rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2 text-moon-cream" }),
h("input", { type: "number", placeholder: "Min", value: srvDur, onChange: (e: InputChange) => setSrvDur(e.target.value), className: "col-span-2 rounded-xl border border-moon-gold/40 bg-moon-bg px-2 py-2 text-moon-cream" }),
h("input", { type: "number", placeholder: "Precio COP *", value: srvPrice, onChange: (e: InputChange) => setSrvPrice(e.target.value), className: "col-span-5 rounded-xl border border-moon-gold/40 bg-moon-bg px-3 py-2 text-moon-cream" }),
h("input", { type: "text", placeholder: "Nota de auditoría *", value: srvNote, onChange: (e: InputChange) => setSrvNote(e.target.value), className: "col-span-8 rounded-xl border border-moon-gold/30 bg-moon-bg px-3 py-2 text-moon-cream" }),
h("button", { type: "submit", className: "col-span-4 rounded-full bg-moon-gold py-2 font-semibold text-moon-card hover:bg-moon-goldLight" }, "+ Agregar")
),
h(
"div",
{ className: "space-y-2 pt-2" },
services.map((s) =>
h(
"div",
{ key: s.id, className: "flex items-center justify-between gap-2 rounded-xl border border-moon-gold/25 bg-moon-bg/75 px-3.5 py-2" },
h("span", { className: "text-moon-cream" }, s.name + " (" + s.durationMin + " min)"),
h(
"div",
{ className: "flex items-center gap-1" },
h("span", { className: "text-moon-goldLight" }, "$"),
h("input", {
type: "number",
defaultValue: s.price,
onBlur: (e: React.FocusEvent<HTMLInputElement>) => handleUpdateServicePrice(s, Number(e.target.value)),
className: "w-24 rounded-lg border border-moon-gold/40 bg-moon-card px-2 py-1 text-right font-bold text-moon-goldLight",
title: "Edita la tarifa y sal del campo para guardar",
})
)
)
)
)
)
),
h(
"section",
{ className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 text-xs shadow-xl" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Bitácora de Auditoría (" + auditLogs.length + " registros)"),
auditLogs.length === 0
? h("p", { className: "text-moon-cream/70" }, "Aún no hay registros en la bitácora.")
: h(
"div",
{ className: "max-h-64 space-y-2 overflow-y-auto pr-1" },
auditLogs.slice(0, 15).map((log) =>
h(
"div",
{ key: log.id, className: "flex flex-col justify-between gap-1 rounded-xl border border-moon-gold/25 bg-moon-bg/80 px-4 py-2.5 sm:flex-row sm:items-center" },
h(
"div",
null,
h("strong", { className: "text-moon-goldLight" }, "[" + log.action + "] " + log.targetName),
h("p", { className: "text-moon-cream/90" }, log.note)
),
h("span", { className: "text-[11px] text-moon-cream/65" }, log.actorName + " · " + new Date(log.createdAt).toLocaleString("es-CO"))
)
)
)
)
);
}