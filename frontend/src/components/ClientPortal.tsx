"use client";
import React, { useState, useEffect } from "react";
import { LunarLoyaltyCard } from "./LunarLoyaltyCard";
import { BookingExperience } from "./BookingExperience";
const h = React.createElement;
interface ClientAppointment {
id: string;
startTime: string;
status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
finalPrice: number;
promoName?: string | null;
rating: number | null;
specialist: { id: string; fullName: string; avatarUrl: string | null };
service?: { name: string };
}
interface ClientNotification {
id: string;
title: string;
message: string;
isRead: boolean;
createdAt: string;
}
export function ClientPortal({
userId,
userName,
loyaltyStamps = 0,
}: {
userId?: string;
userName: string;
loyaltyStamps?: number;
}) {
const [activeTab, setActiveTab] = useState<"AGENDAR" | "MIS_CITAS" | "NOTIFICACIONES" | "FIDELIDAD">("AGENDAR");
const [appointments, setAppointments] = useState<ClientAppointment[]>([]);
const [notifications, setNotifications] = useState<ClientNotification[]>([]);
const [loading, setLoading] = useState(false);
const [statusMsg, setStatusMsg] = useState<string | null>(null);
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const loadClientData = async () => {
if (!userId) return;
setLoading(true);
try {
const [appRes, notifRes] = await Promise.all([
fetch(API_URL + "/appointments?clientId=" + userId),
fetch(API_URL + "/appointments/notifications?userId=" + userId),
]);
if (appRes.ok) setAppointments(await appRes.json());
if (notifRes.ok) setNotifications(await notifRes.json());
} catch {
setStatusMsg("No se pudo cargar tu información.");
} finally {
setLoading(false);
}
};
useEffect(() => {
loadClientData();
}, [userId]);
const handleOpenNotifications = async () => {
setActiveTab("NOTIFICACIONES");
if (userId) {
await fetch(API_URL + "/appointments/notifications/" + userId + "/read-all", { method: "PATCH" });
setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
}
};
const handleRate = async (appointmentId: string, stars: number) => {
const res = await fetch(API_URL + "/appointments/" + appointmentId + "/rate", {
method: "PATCH",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ rating: stars }),
});
if (res.ok) {
setAppointments((prev) => prev.map((a) => (a.id === appointmentId ? { ...a, rating: stars } : a)));
setStatusMsg("¡Gracias por calificar tu experiencia con " + stars + " estrellas!");
}
};
const handleCancel = async (appointmentId: string) => {
const res = await fetch(API_URL + "/appointments/" + appointmentId + "/cancel", { method: "PATCH" });
if (res.ok) {
setAppointments((prev) => prev.map((a) => (a.id === appointmentId ? { ...a, status: "CANCELLED" } : a)));
setStatusMsg("Tu cita ha sido cancelada.");
}
};
const unreadCount = notifications.filter((n) => !n.isRead).length;
const starValues = Array.of(1, 2, 3, 4, 5);
return h(
"div",
{ className: "space-y-8" },
h(
"div",
{ className: "flex flex-col justify-between gap-4 rounded-3xl border border-moon-gold/50 bg-moon-card p-6 shadow-xl sm:flex-row sm:items-center" },
h(
"div",
null,
h("span", { className: "text-xs tracking-[0.25em] text-moon-goldLight uppercase" }, "Bienvenida de nuevo"),
h("h2", { className: "font-serif text-3xl text-moon-cream" }, userName)
),
h(
"nav",
{ className: "flex flex-wrap gap-2" },
h("button", { type: "button", onClick: () => setActiveTab("AGENDAR"), className: activeTab === "AGENDAR" ? "rounded-full bg-moon-gold px-4 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-bg/60 px-4 py-2 text-xs font-medium text-moon-cream" }, "Agendar Cita"),
h("button", { type: "button", onClick: () => { setActiveTab("MIS_CITAS"); loadClientData(); }, className: activeTab === "MIS_CITAS" ? "rounded-full bg-moon-gold px-4 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-bg/60 px-4 py-2 text-xs font-medium text-moon-cream" }, "Mis Citas (" + appointments.length + ")"),
h("button", { type: "button", onClick: handleOpenNotifications, className: activeTab === "NOTIFICACIONES" ? "rounded-full bg-moon-gold px-4 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-bg/60 px-4 py-2 text-xs font-medium text-moon-cream" }, "Notificaciones" + (unreadCount > 0 ? " (" + unreadCount + " nuevas)" : "")),
h("button", { type: "button", onClick: () => setActiveTab("FIDELIDAD"), className: activeTab === "FIDELIDAD" ? "rounded-full bg-moon-gold px-4 py-2 text-xs font-semibold text-moon-card shadow" : "rounded-full border border-moon-gold/45 bg-moon-bg/60 px-4 py-2 text-xs font-medium text-moon-cream" }, "Tarjeta Lunar (" + loyaltyStamps + "/10)")
)
),
statusMsg &&
h(
"div",
{ className: "flex items-center justify-between rounded-2xl border border-moon-goldLight/60 bg-moon-sage/80 px-5 py-3 text-xs text-moon-cream" },
h("span", null, statusMsg),
h("button", { onClick: () => setStatusMsg(null), className: "font-bold text-moon-goldLight" }, "✕")
),
activeTab === "AGENDAR" && h(BookingExperience, { clientId: userId, onBooked: loadClientData }),
activeTab === "FIDELIDAD" && h(LunarLoyaltyCard, { completedVisits: loyaltyStamps, showProgress: true }),
activeTab === "NOTIFICACIONES" &&
h(
"section",
{ className: "space-y-3 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 shadow-xl" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Notificaciones de tus Citas"),
notifications.length === 0
? h("p", { className: "py-6 text-center text-xs text-moon-cream/75" }, "Aún no tienes notificaciones.")
: notifications.map((n) =>
h(
"div",
{ key: n.id, className: "rounded-2xl border border-moon-gold/35 bg-moon-bg/85 p-4 text-xs" },
h("strong", { className: "text-moon-goldLight" }, n.title),
h("p", { className: "mt-1 text-moon-cream" }, n.message),
h("span", { className: "mt-1 block text-[10px] text-moon-cream/60" }, new Date(n.createdAt).toLocaleString("es-CO"))
)
)
),
activeTab === "MIS_CITAS" &&
h(
"section",
{ className: "space-y-4 rounded-3xl border border-moon-gold/45 bg-moon-card p-6 shadow-xl" },
h("h3", { className: "font-serif text-2xl text-moon-goldLight" }, "Historial de Citas"),
loading
? h("p", { className: "py-6 text-center text-xs text-moon-cream/75" }, "Cargando tus citas...")
: appointments.length === 0
? h("p", { className: "py-6 text-center text-xs text-moon-cream/75" }, "Aún no tienes citas registradas.")
: appointments.map((app) =>
h(
"div",
{ key: app.id, className: "flex flex-col justify-between gap-4 rounded-2xl border border-moon-gold/35 bg-moon-bg/85 p-4 text-xs sm:flex-row sm:items-center" },
h(
"div",
{ className: "flex items-center gap-3" },
h("img", { src: app.specialist?.avatarUrl || "/moon-logo-hero.png", alt: app.specialist?.fullName || "Especialista", className: "h-12 w-12 rounded-full border border-moon-goldLight object-cover" }),
h(
"div",
null,
h("span", { className: "font-semibold text-moon-goldLight" }, new Date(app.startTime).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })),
h("h4", { className: "font-serif text-lg text-moon-cream" }, app.service?.name || "Servicio Moon Nails"),
h("p", { className: "text-moon-cream/80" }, "Especialista: " + (app.specialist?.fullName || "Asignada") + " · $" + Number(app.finalPrice).toLocaleString("es-CO") + (app.promoName ? " (" + app.promoName + ")" : ""))
)
),
h(
"div",
{ className: "flex flex-col items-end gap-2" },
app.status === "CONFIRMED" && h("button", { type: "button", onClick: () => handleCancel(app.id), className: "rounded-full border border-red-300/60 px-4 py-1.5 text-red-200 hover:bg-red-900/30" }, "Cancelar Cita"),
app.status === "CANCELLED" && h("span", { className: "rounded-full border border-red-300/40 px-3 py-1 text-red-200" }, "Cancelada"),
app.status === "COMPLETED" &&
h(
"div",
{ className: "flex items-center gap-1" },
h("span", { className: "mr-1 text-moon-cream/80" }, "Califica:"),
starValues.map((star) =>
h("button", { key: star, type: "button", onClick: () => handleRate(app.id, star), className: (app.rating || 0) >= star ? "text-lg text-moon-goldLight" : "text-lg text-moon-cream/30 hover:text-moon-goldLight" }, "★")
)
)
)
)
)
)
);
}

