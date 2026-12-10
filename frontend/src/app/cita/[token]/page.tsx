"use client";
import React, { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

function ManageAppointmentContent() {
  const params = useParams();
  const token = String(params?.token || "MNS-1001");
  const [status, setStatus] = useState<"CONFIRMED" | "CANCELLED">("CONFIRMED");
  const [dateText, setDateText] = useState("05 Dic 2026 - 15:30");
  const [newDate, setNewDate] = useState("2026-12-06");
  const [newSlot, setNewSlot] = useState("11:00");
  const [showReschedule, setShowReschedule] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-moon-bg px-4 py-10 text-moon-cream">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="text-center">
          <Link href="/" className="font-serif text-2xl font-semibold text-moon-goldLight">Moon Nails Studio</Link>
          <p className="mt-1 text-xs tracking-widest text-moon-gold uppercase">Autogestion de Cita</p>
        </div>
        {message && <div className="rounded-xl border border-moon-gold/60 bg-moon-sage/60 p-4 text-center text-xs text-moon-goldLight">{message}</div>}
        <div className="rounded-3xl border border-moon-gold/40 bg-moon-card p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-moon-gold/20 pb-4">
            <span className="font-mono text-xs text-moon-gold">REF: {token.slice(0, 8).toUpperCase()}</span>
            <span className="rounded-full bg-moon-gold/20 px-3 py-1 text-[11px] font-semibold text-moon-goldLight uppercase">{status}</span>
          </div>
          <div className="mt-5 flex items-center gap-4">
            <img src="https://unsplash.com" alt="Sofia Vargas" className="h-16 w-16 rounded-full border-2 border-moon-gold object-cover" />
            <div>
              <span className="text-[11px] text-moon-cream/65 uppercase">Tu Especialista</span>
              <h2 className="font-serif text-xl text-moon-goldLight">Sofia Vargas</h2>
              <span className="text-xs text-moon-gold">★ 4.9 Estrellas</span>
            </div>
          </div>
          <div className="mt-6 space-y-2 rounded-2xl border border-moon-gold/20 bg-moon-bg/70 p-4 text-sm">
            <div className="flex justify-between"><span className="text-moon-cream/70">Servicio:</span><span>Acrilico y semipermanente</span></div>
            <div className="flex justify-between"><span className="text-moon-cream/70">Fecha:</span><span className="font-semibold text-moon-goldLight">{dateText}</span></div>
          </div>
          {status === "CONFIRMED" && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setShowReschedule(!showReschedule)} className="rounded-full bg-moon-gold py-2.5 text-xs font-semibold text-moon-bg">Reagendar</button>
                <button type="button" onClick={() => { setStatus("CANCELLED"); setMessage("Cita cancelada."); }} className="rounded-full border border-red-400/50 py-2.5 text-xs font-semibold text-red-300">Cancelar</button>
              </div>
              {showReschedule && (
                <div className="space-y-3 rounded-2xl border border-moon-gold/35 bg-moon-bg p-4">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="rounded-xl border border-moon-gold/40 bg-moon-card px-3 py-2 text-xs text-moon-cream" />
                    <select value={newSlot} onChange={(e) => setNewSlot(e.target.value)} className="rounded-xl border border-moon-gold/40 bg-moon-card px-3 py-2 text-xs text-moon-cream">
                      <option value="09:00">09:00</option>
                      <option value="11:00">11:00</option>
                      <option value="14:30">14:30</option>
                    </select>
                  </div>
                  <button type="button" onClick={() => { setDateText(newDate + " - " + newSlot); setShowReschedule(false); setMessage("Cita reagendada."); }} className="w-full rounded-full bg-moon-gold py-2 text-xs font-semibold text-moon-bg">Confirmar Cambio</button>
                </div>
              )}
            </div>
          )}
          <div className="mt-6 border-t border-moon-gold/20 pt-4 text-center">
            <p className="text-xs text-moon-cream/70">Califica a tu estilista:</p>
            <div className="mt-2 flex justify-center gap-2 text-2xl">
              {stars.map((s) => (
                <button key={s} type="button" onClick={() => { setRating(s); setMessage("Calificado con " + s + " estrellas!"); }}>
                  <span className={s <= rating ? "text-moon-gold" : "text-moon-cream/30"}>★</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="text-center">
          <Link href="/" className="text-xs text-moon-goldLight hover:underline">← Volver al inicio</Link>
        </div>
      </div>
    </div>
  );
}

export default function ManageAppointmentPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-moon-bg text-moon-goldLight">Cargando cita lunar...</div>}>
      <ManageAppointmentContent />
    </Suspense>
  );
}
