node -e '
const fs = require("fs");
const path = require("path");

const write = (rel, content) => {
  const full = path.join("frontend", rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trimStart(), "utf8");
  console.log("OK:", full);
};

write("src/components/ClientPortal.tsx", `
"use client";
import React, { useState } from "react";
import { LunarLoyaltyCard } from "./LunarLoyaltyCard";

interface AppointmentItem {
  id: string;
  serviceName: string;
  specialistName: string;
  dateLabel: string;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
  finalPrice: number;
  rating: number;
}

const INITIAL_DATA: AppointmentItem[] = [
  {
    id: "1",
    serviceName: "Acrilico y semipermanente",
    specialistName: "Sofia Vargas",
    dateLabel: "05 Dic 2026 - 15:30",
    status: "CONFIRMED",
    finalPrice: 124000,
    rating: 0,
  },
  {
    id: "2",
    serviceName: "Base Ruber y Semi",
    specialistName: "Valentina Ruiz",
    dateLabel: "14 Nov 2026 - 10:00",
    status: "COMPLETED",
    finalPrice: 68000,
    rating: 0,
  },
];

export function ClientPortal({ userName, loyaltyStamps }: { userName: string; loyaltyStamps: number }) {
  const [appointments, setAppointments] = useState(INITIAL_DATA);
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  const handleCancel = (id: string) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: "CANCELLED" } : a)));
  };

  const handleRate = (id: string, rating: number) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, rating } : a)));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-moon-gold/30 bg-moon-card p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs tracking-widest text-moon-gold uppercase">Bienvenida</span>
          <h2 className="font-serif text-3xl text-moon-goldLight">{userName}</h2>
        </div>
        <div className="rounded-xl border border-moon-gold/40 bg-moon-bg px-4 py-2 text-center">
          <span className="block text-[10px] text-moon-cream/70 uppercase">Progreso Lunar</span>
          <span className="font-serif text-xl font-bold text-moon-goldLight">{loyaltyStamps} / 10</span>
        </div>
      </div>

      <LunarLoyaltyCard completedVisits={loyaltyStamps} />

      <section className="rounded-2xl border border-moon-gold/30 bg-moon-card p-6">
        <h3 className="font-serif text-2xl text-moon-goldLight">Mis Citas y Calificaciones</h3>
        <div className="mt-4 space-y-3">
          {appointments.map((app) => (
            <div key={app.id} className="flex flex-col justify-between gap-3 rounded-xl border border-moon-gold/25 bg-moon-bg/70 p-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs text-moon-gold">{app.dateLabel}</span>
                <h4 className="font-serif text-lg text-moon-cream">{app.serviceName}</h4>
                <p className="text-xs text-moon-cream/70">
                  Estilista: <strong>{app.specialistName}</strong> - ${app.finalPrice.toLocaleString("es-CO")}
                </p>
              </div>
              {app.status === "CONFIRMED" && (
                <button onClick={() => handleCancel(app.id)} className="rounded-full border border-red-400/40 px-4 py-1.5 text-xs text-red-300 hover:bg-red-950">
                  Cancelar Cita
                </button>
              )}
              {app.status === "COMPLETED" && (
                <div className="flex items-center gap-1">
                  {stars.map((s) => (
                    <button key={s} type="button" onClick={() => handleRate(app.id, s)} className="text-xl">
                      <span className={s <= app.rating ? "text-moon-gold" : "text-moon-cream/30"}>★</span>
                    </button>
                  ))}
                </div>
              )}
              {app.status === "CANCELLED" && <span className="text-xs text-red-400">Cancelada</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
`);

write("src/components/AuthModal.tsx", `
"use client";
import React, { useState } from "react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (userData: { name: string; email: string; loyaltyStamps: number }) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");

  if (!isOpen) return null;

  const handleSocial = (provider: string) => {
    onSuccess({ name: provider === "google" ? "Camila Restrepo" : "Valeria Mendoza", email: "clienta@moon.com", loyaltyStamps: 6 });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess({ name: fullName || "Camila Restrepo", email, loyaltyStamps: 6 });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-moon-gold/45 bg-moon-card p-6 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-moon-cream/60 hover:text-moon-gold">✕</button>
        <div className="text-center">
          <span className="text-[11px] tracking-[0.25em] text-moon-gold uppercase">Moon Nails Studio</span>
          <h2 className="mt-1 font-serif text-3xl text-moon-goldLight">{mode === "LOGIN" ? "Tu Espacio Lunar" : "Unete al Ritual"}</h2>
        </div>
        <div className="mt-4 space-y-2">
          <button type="button" onClick={() => handleSocial("google")} className="flex w-full items-center justify-center gap-2 rounded-full border border-moon-gold/45 bg-moon-bg py-2.5 text-xs font-medium text-moon-cream hover:border-moon-gold">
            <span className="font-bold text-red-400">G</span> Continuar con Google
          </button>
          <button type="button" onClick={() => handleSocial("facebook")} className="flex w-full items-center justify-center gap-2 rounded-full border border-moon-gold/45 bg-moon-bg py-2.5 text-xs font-medium text-moon-cream hover:border-moon-gold">
            <span className="font-bold text-blue-400">f</span> Continuar con Facebook
          </button>
        </div>
        <div className="my-4 flex items-center gap-3 text-[11px] text-moon-cream/50">
          <span className="h-px flex-1 bg-moon-gold/20" /><span>o con tu correo</span><span className="h-px flex-1 bg-moon-gold/20" />
        </div>
        <div className="grid grid-cols-2 rounded-full border border-moon-gold/30 bg-moon-bg p-1 text-xs">
          <button type="button" onClick={() => setMode("LOGIN")} className={`rounded-full py-1.5 font-medium ${mode === "LOGIN" ? "bg-moon-gold text-moon-bg" : "text-moon-cream/70"}`}>Iniciar Sesion</button>
          <button type="button" onClick={() => setMode("REGISTER")} className={`rounded-full py-1.5 font-medium ${mode === "REGISTER" ? "bg-moon-gold text-moon-bg" : "text-moon-cream/70"}`}>Registrarme</button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          {mode === "REGISTER" && (
            <>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nombre completo" className="w-full rounded-xl border border-moon-gold/35 bg-moon-bg px-3.5 py-2 text-moon-cream" />
              <div className="grid grid-cols-2 gap-2">
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp" className="w-full rounded-xl border border-moon-gold/35 bg-moon-bg px-3.5 py-2 text-moon-cream" />
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full rounded-xl border border-moon-gold/35 bg-moon-bg px-3.5 py-2 text-moon-cream" />
              </div>
            </>
          )}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo electronico" className="w-full rounded-xl border border-moon-gold/35 bg-moon-bg px-3.5 py-2 text-moon-cream" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contrasena" className="w-full rounded-xl border border-moon-gold/35 bg-moon-bg px-3.5 py-2 text-moon-cream" />
          <button type="submit" className="w-full rounded-full bg-moon-gold py-2.5 font-semibold text-moon-bg hover:bg-moon-goldLight">
            {mode === "LOGIN" ? "Entrar a mi Agenda" : "Crear Cuenta Lunar"}
          </button>
        </form>
      </div>
    </div>
  );
}
`);

write("src/components/BookingExperience.tsx", `
"use client";
import React, { useState } from "react";

const SERVICES = [
  { id: "srv-1", name: "Acrilico y semipermanente", duration: 120, price: 155000 },
  { id: "srv-2", name: "Base Ruber y Semi", duration: 90, price: 68000 },
  { id: "srv-3", name: "Semipermanente", duration: 60, price: 50000 },
  { id: "srv-4", name: "Manos y pies tradicional", duration: 120, price: 55000 },
];

const SPECIALISTS = [
  { id: "sp-1", fullName: "Sofia Vargas", avatarUrl: "https://unsplash.com", specialty: "Acrilico & Soft Gel", rating: 4.9, reviews: 128, streak: 14 },
  { id: "sp-2", fullName: "Valentina Ruiz", avatarUrl: "https://unsplash.com", specialty: "Base Ruber & Diseno", rating: 5.0, reviews: 94, streak: 22 },
];

const SLOTS = ["09:00", "10:30", "13:00", "15:30", "17:00"];

