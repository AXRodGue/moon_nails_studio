"use client";
import React, { useState } from "react";

export function TwinMoonCard({ onApplyTwinPromo }: { onApplyTwinPromo?: (referrer: string, friend: string) => void }) {
  const [referrerName, setReferrerName] = useState("");
  const [friendName, setFriendName] = useState("");
  const [applied, setApplied] = useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referrerName || !friendName) return;
    setApplied(true);
    if (onApplyTwinPromo) onApplyTwinPromo(referrerName, friendName);
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-moon-gold/60 bg-gradient-to-b from-moon-sage via-moon-bg to-moon-card p-4 shadow-2xl sm:p-6">
      <div className="rounded-2xl border border-moon-gold/45 px-5 py-8 text-center sm:px-10">
        <p className="font-serif text-sm tracking-[0.28em] text-moon-goldLight uppercase">
          Moon Nails Studio
        </p>
        <p className="mt-1 text-[11px] tracking-[0.3em] text-moon-cream/80 uppercase">
          · Salón de Uñas ·
        </p>

        <h2 className="mt-4 font-serif text-3xl text-moon-cream sm:text-4xl">
          Trae a tu luna gemela
        </h2>
        <p className="mx-auto mt-2 max-w-md font-serif text-sm text-moon-cream/90">
          Tu traes a tu amiga o familiar y ambas obtienen descuento
        </p>

        {/* Ilustración vectorial de las dos lunas conectadas por constelación (Imagen 1) */}
        <div className="my-6 flex items-center justify-center">
          <svg className="h-28 w-72 text-moon-goldLight" viewBox="0 0 320 110" fill="none">
            {/* Luna Izquierda */}
            <path
              d="M78 15C50 18 30 40 30 65C30 90 50 105 78 102C58 95 46 80 46 60C46 40 58 23 78 15Z"
              fill="url(#goldGrad)"
            />
            {/* Luna Derecha */}
            <path
              d="M242 15C270 18 290 40 290 65C290 90 270 105 242 102C262 95 274 80 274 60C274 40 262 23 242 15Z"
              fill="url(#goldGrad)"
            />
            {/* Constelación que une ambas lunas */}
            <path
              d="M75 45 L115 62 L155 78 L195 60 L235 48"
              stroke="#f7e6b5"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx="75" cy="45" r="2.5" fill="#fcf9f0" />
            <circle cx="115" cy="62" r="3.5" fill="#f7e6b5" />
            <circle cx="155" cy="78" r="4" fill="#fcf9f0" />
            <circle cx="195" cy="60" r="3.5" fill="#f7e6b5" />
            <circle cx="235" cy="48" r="2.5" fill="#fcf9f0" />
            <defs>
              <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fcf9f0" />
                <stop offset="50%" stopColor="#f7e6b5" />
                <stop offset="100%" stopColor="#d8b467" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Placa central 20% Descuento */}
        <div className="mx-auto inline-block rounded-xl border border-moon-gold/70 bg-moon-card/80 px-6 py-2.5 shadow-md">
          <span className="font-serif text-sm font-semibold tracking-[0.18em] text-moon-goldLight uppercase">
            20% Descuento Para Ambas
          </span>
        </div>

        {/* Campos interactivos iguales a la tarjeta física */}
        <form onSubmit={handleApply} className="mx-auto mt-7 max-w-lg space-y-4">
          <div className="grid gap-4 text-left sm:grid-cols-2">
            <div>
              <label className="block text-xs text-moon-cream/90">Nombre de quien refiere:</label>
              <input
                type="text"
                required
                value={referrerName}
                onChange={(e) => setReferrerName(e.target.value)}
                placeholder="Tu nombre"
                className="mt-1 w-full border-b border-dashed border-moon-goldLight/70 bg-transparent px-1 py-1.5 text-sm text-moon-cream placeholder:text-moon-cream/45 focus:border-moon-goldLight focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-moon-cream/90">Nombre de amiga/familiar:</label>
              <input
                type="text"
                required
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Nombre de tu luna gemela"
                className="mt-1 w-full border-b border-dashed border-moon-goldLight/70 bg-transparent px-1 py-1.5 text-sm text-moon-cream placeholder:text-moon-cream/45 focus:border-moon-goldLight focus:outline-none"
              />
            </div>
          </div>

          {applied ? (
            <div className="rounded-xl border border-moon-goldLight/60 bg-moon-sage/70 p-2.5 text-xs text-moon-goldLight">
              ✦ ¡Beneficio activado para {referrerName} y {friendName}! Selecciona tu cita arriba.
            </div>
          ) : (
            <button
              type="submit"
              className="mt-2 rounded-full border border-moon-goldLight bg-moon-gold px-6 py-2 text-xs font-semibold text-moon-card transition hover:bg-moon-goldLight"
            >
              Activar 20% para Ambas
            </button>
          )}
        </form>

        <p className="mt-6 text-[11px] text-moon-cream/80">
          Presenta esta tarjeta al agendar tu cita · Válido para ambas al momento de su cita · No acumulable con otras promociones
        </p>
      </div>
    </section>
  );
}
