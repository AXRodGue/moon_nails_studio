'use client';
import React from 'react';

export interface SpecialistProfile {
  id: string;
  fullName: string;
  avatarUrl: string;
  specialty: string;
  averageRating: number;
  totalReviews: number;
  fiveStarStreak: number; // Racha consecutiva de 5 estrellas
}

const SAMPLE_SPECIALISTS: SpecialistProfile[] = [
  {
    id: 'sp-1',
    fullName: 'Sofía Vargas',
    avatarUrl: 'https://unsplash.com',
    specialty: 'Acrílico & Soft Gel',
    averageRating: 4.9,
    totalReviews: 128,
    fiveStarStreak: 14,
  },
  {
    id: 'sp-2',
    fullName: 'Valentina Ruiz',
    avatarUrl: 'https://unsplash.com',
    specialty: 'Base Ruber & Diseño Botánico',
    averageRating: 5.0,
    totalReviews: 94,
    fiveStarStreak: 22,
  },
];

export function SpecialistSelector({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="block text-xs text-moon-cream/75 uppercase">
        Elige tu Especialista Lunar
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        {SAMPLE_SPECIALISTS.map((sp) => {
          const isSelected = selectedId === sp.id;
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => onSelect(sp.id)}
              className={`flex items-center gap-4 rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-moon-gold bg-moon-sage/55 shadow-[0_0_20px_rgba(212,175,55,0.25)]'
                  : 'border-moon-gold/25 bg-moon-bg/65 hover:border-moon-gold/60'
              }`}
            >
              {/* Foto circular con borde dorado */}
              <div className="relative h-16 w-16 shrink-0">
                <img
                  src={sp.avatarUrl}
                  alt={sp.fullName}
                  className="h-16 w-16 rounded-full border-2 border-moon-gold object-cover"
                />
                {/* Insignia de racha */}
                {sp.fiveStarStreak >= 5 && (
                  <span
                    title={`Racha de ${sp.fiveStarStreak} citas seguidas con 5 estrellas`}
                    className="absolute -right-1 -bottom-1 rounded-full border border-moon-bg bg-moon-gold px-1.5 py-0.5 text-[10px] font-bold text-moon-bg"
                  >
                    🔥 {sp.fiveStarStreak}
                  </span>
                )}
              </div>

              {/* Información y Estrellas Acumuladas */}
              <div className="min-w-0 flex-1">
                <h4 className="truncate font-serif text-lg font-semibold text-moon-goldLight">
                  {sp.fullName}
                </h4>
                <p className="truncate text-xs text-moon-cream/70">{sp.specialty}</p>

                <div className="mt-1.5 flex items-center gap-2 text-xs">
                  <span className="font-bold text-moon-gold">
                    ★ {sp.averageRating.toFixed(1)}
                  </span>
                  <span className="text-moon-cream/60">({sp.totalReviews} reseñas)</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
