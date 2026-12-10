"use client";
import React from "react";

const MOON_PHASES = [
  { step: 1, name: "1 · Luna Nueva", lightAngle: "0%", hasStars: true },
  { step: 2, name: "2 · Creciente Inicial", lightAngle: "18%", hasStars: true },
  { step: 3, name: "3 · Creciente", lightAngle: "30%", hasStars: true },
  { step: 4, name: "4 · Cuarto Creciente", lightAngle: "50%", hasStars: true },
  { step: 5, name: "5 · Gibbosa Creciente", lightAngle: "65%", hasStars: false },
  { step: 6, name: "6 · Gibbosa", lightAngle: "75%", hasStars: false },
  { step: 7, name: "7 · Casi Llena", lightAngle: "85%", hasStars: false },
  { step: 8, name: "8 · Pre-Luna Llena", lightAngle: "92%", hasStars: false },
  { step: 9, name: "9 · Llena Cercana", lightAngle: "97%", hasStars: false },
  { step: 10, name: "10 · LUNA LLENA", lightAngle: "100%", hasStars: false },
];

export function LunarLoyaltyCard({
  completedVisits = 0,
  showProgress = false,
}: {
  completedVisits?: number;
  showProgress?: boolean;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-moon-gold/70 bg-gradient-to-b from-moon-sage via-moon-bg to-moon-card p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-6">
      <div className="relative rounded-2xl border border-moon-gold/50 px-4 py-8 text-center sm:px-8">
        <div className="flex items-center justify-between text-xs text-moon-goldLight/85">
          <span>✦ ☾</span>
          <span className="tracking-[0.28em] uppercase">Moon Nails Studio</span>
          <span>✦</span>
        </div>

        <h2 className="mt-2 font-serif text-3xl font-normal tracking-wide text-moon-goldLight sm:text-4xl">
          Tarjeta de Fidelidad
        </h2>
        <p className="mt-1 font-serif text-base text-moon-cream/90">
          Cada visita una fase lunar
        </p>

        {/* Cuadrícula de 10 Lunas con Relieve 3D y Aro Dorado */}
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-5">
          {MOON_PHASES.map((phase) => {
            const isStamped = showProgress && phase.step <= completedVisits;
            const isFullMoon = phase.step === 10;

            return (
              <div key={phase.step} className="group flex flex-col items-center">
                {/* Aro Dorado Exterior con Iluminación Tenue */}
                <div
                  className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 p-1.5 transition-transform duration-300 group-hover:scale-105 ${
                    isFullMoon
                      ? "border-moon-goldLight bg-moon-gold/20 shadow-[0_0_28px_rgba(247,230,181,0.65)]"
                      : isStamped
                      ? "border-moon-goldLight bg-moon-gold/15 shadow-[0_0_18px_rgba(216,180,103,0.45)]"
                      : "border-moon-gold/65 bg-moon-card/40 shadow-[0_0_14px_rgba(216,180,103,0.2)]"
                  }`}
                >
                  {/* Estrellas sutiles de fondo en las primeras fases */}
                  {phase.hasStars && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                      <span className="absolute top-2.5 left-3 h-0.5 w-0.5 animate-pulse rounded-full bg-moon-goldLight" />
                      <span className="absolute top-5 right-3.5 h-1 w-1 rounded-full bg-moon-cream/70" />
                      <span className="absolute bottom-3 left-5 h-0.5 w-0.5 rounded-full bg-moon-goldLight/80" />
                      <span className="absolute right-4 bottom-4 h-0.5 w-0.5 animate-pulse rounded-full bg-moon-cream/60" />
                    </div>
                  )}

                  {/* Esfera Lunar 3D */}
                  <div
                    className="relative h-full w-full overflow-hidden rounded-full shadow-[inset_-6px_-6px_12px_rgba(25,35,30,0.75),inset_3px_3px_8px_rgba(255,248,225,0.45)]"
                    style={{
                      background: isFullMoon
                        ? "radial-gradient(circle at 35% 35%, #fffbeb 0%, #f7e6b5 45%, #d8b467 85%, #9e7b32 100%)"
                        : phase.step === 1
                        ? "radial-gradient(circle at 30% 30%, #4b5d53 0%, #2f3c35 80%)"
                        : `linear-gradient(270deg, #f7e6b5 ${phase.lightAngle}, #3b4b42 ${phase.lightAngle})`,
                    }}
                  >
                    {/* Cráteres sutiles 3D */}
                    <span className="absolute top-3 left-4 h-2 w-2 rounded-full bg-black/10 blur-[0.5px]" />
                    <span className="absolute right-3 bottom-3.5 h-2.5 w-2.5 rounded-full bg-black/10 blur-[0.5px]" />

                    {isStamped && !isFullMoon && (
                      <div className="absolute inset-0 flex items-center justify-center bg-moon-card/45 backdrop-blur-[1px]">
                        <span className="rounded-full border border-moon-goldLight bg-moon-card/90 px-1.5 py-0.5 text-[10px] font-bold text-moon-goldLight">
                          ✓
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <span className="mt-2.5 text-xs font-medium text-moon-cream">
                  {phase.name}
                </span>

                {isFullMoon && (
                  <span className="mt-1 rounded border border-moon-goldLight/70 bg-moon-card/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-moon-goldLight uppercase shadow">
                    40% DESCUENTO
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 border-t border-moon-gold/30 pt-5">
          <p className="font-serif text-2xl italic text-moon-goldLight">
            Tu luna llena te premia
          </p>
          <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-moon-cream/90">
            Completa las 10 fases y obtén <strong>40% de descuento</strong> en tu siguiente servicio de uñas.
            {showProgress
              ? " Tu progreso actual se actualiza automáticamente en cada visita."
              : " Inicia sesión en tu cuenta para ver tu avance personal."}
          </p>
        </div>
      </div>
    </section>
  );
}
