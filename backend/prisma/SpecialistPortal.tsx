'use client';
import React, { useState } from 'react';

interface CompletedServiceLog {
  id: string;
  consecutive: string;
  date: string;
  time: string;
  serviceName: string;
  branchName: string;
  servicePrice: number;
  specialistEarnings: number;
  clientRating?: number;
}

const SAMPLE_PAYOUTS: CompletedServiceLog[] = [
  {
    id: '1',
    consecutive: 'FESQ-33204',
    date: '2026-11-07',
    time: '19:12:31',
    serviceName: 'Retiro de acrílico',
    branchName: 'SEDE GALÁN',
    servicePrice: 25000,
    specialistEarnings: 12500,
    clientRating: 5,
  },
  {
    id: '2',
    consecutive: 'FESQ-33201',
    date: '2026-11-07',
    time: '19:06:54',
    serviceName: 'Reparación 1 uña acrílico + color',
    branchName: 'SEDE GALÁN',
    servicePrice: 12000,
    specialistEarnings: 6000,
    clientRating: 5,
  },
  {
    id: '3',
    consecutive: 'FESQ-33197',
    date: '2026-11-07',
    time: '18:46:25',
    serviceName: 'Mantenimiento y semi',
    branchName: 'SEDE GALÁN',
    servicePrice: 95000,
    specialistEarnings: 47500,
    clientRating: 5,
  },
];

export function SpecialistPortal({
  specialist,
}: {
  specialist: SpecialistProfile;
}) {
  const [viewMode, setViewMode] = useState<'DETALLADO' | 'RESUMEN'>('DETALLADO');

  const totalServicesBilled = SAMPLE_PAYOUTS.reduce((acc, s) => acc + s.servicePrice, 0);
  const totalToPaySpecialist = SAMPLE_PAYOUTS.reduce((acc, s) => acc + s.specialistEarnings, 0);

  return (
    <div className="space-y-6">
      {/* Cabecera de Perfil de Estilista con Foto Circular y Racha */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-moon-gold/40 bg-moon-card p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={specialist.avatarUrl}
            alt={specialist.fullName}
            className="h-20 w-20 rounded-full border-2 border-moon-gold object-cover shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          />
          <div>
            <span className="text-[11px] tracking-[0.2em] text-moon-gold uppercase">
              Portal de Estilista
            </span>
            <h2 className="font-serif text-3xl text-moon-goldLight">{specialist.fullName}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-moon-cream/80">
              <span className="font-semibold text-moon-gold">
                ★ {specialist.averageRating.toFixed(1)} ({specialist.totalReviews} calificaciones)
              </span>
              <span className="rounded-full bg-moon-gold/20 px-2.5 py-0.5 text-moon-goldLight">
                🔥 Racha: {specialist.fiveStarStreak} de 5★
              </span>
            </div>
          </div>
        </div>

        {/* Tarjeta Total a Pagar */}
        <div className="rounded-2xl border border-moon-gold/50 bg-moon-bg px-6 py-4 text-right">
          <span className="block text-xs text-moon-cream/70 uppercase">Total a Pagar</span>
          <span className="font-serif text-3xl font-bold text-moon-goldLight">
            $ {totalToPaySpecialist.toLocaleString('es-CO')}
          </span>
          <span className="block text-[11px] text-moon-gold">
            Producción bruta: $ {totalServicesBilled.toLocaleString('es-CO')}
          </span>
        </div>
      </div>

      {/* Selector Detallado / Resumen */}
      <div className="flex border-b border-moon-gold/25">
        {(['DETALLADO', 'RESUMEN'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setViewMode(tab)}
            className={`px-6 py-2.5 text-xs font-semibold tracking-wider uppercase transition ${
              viewMode === tab
                ? 'border-b-2 border-moon-gold text-moon-goldLight'
                : 'text-moon-cream/55 hover:text-moon-cream'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Vista Detallada (Inspirada en la captura de liquidación) */}
      {viewMode === 'DETALLADO' ? (
        <div className="space-y-3">
          {SAMPLE_PAYOUTS.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between rounded-2xl border border-moon-gold/25 bg-moon-card p-4"
            >
              <div className="space-y-1 text-xs text-moon-cream/85">
                <div className="flex items-center gap-3 text-moon-cream/65">
                  <span>📅 {item.date}</span>
                  <span>🕒 {item.time}</span>
                </div>
                <p className="font-serif text-lg font-medium text-moon-goldLight">
                  {item.serviceName}
                </p>
                <p className="text-[11px] font-semibold tracking-wider text-moon-gold uppercase">
                  📍 {item.branchName}
                </p>
                <div className="pt-1 text-xs">
                  <span className="text-moon-cream/60">Valor servicio: </span>
                  <span>${item.servicePrice.toLocaleString('es-CO')}</span>
                  <span className="mx-2 text-moon-gold/40">|</span>
                  <span className="font-semibold text-emerald-300">
                    Tu pago: ${item.specialistEarnings.toLocaleString('es-CO')}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="block font-mono text-xs font-semibold text-moon-gold">
                  {item.consecutive}
                </span>
                {item.clientRating && (
                  <span className="mt-2 inline-block rounded-full bg-moon-bg px-2.5 py-0.5 text-[11px] text-moon-gold">
                    ★ {item.clientRating}.0
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Vista Resumen Consolidado */
        <div className="grid gap-4 rounded-2xl border border-moon-gold/30 bg-moon-card p-6 sm:grid-cols-3">
          <div className="rounded-xl bg-moon-bg/70 p-4">
            <span className="text-xs text-moon-cream/65">Servicios Realizados</span>
            <p className="mt-1 font-serif text-2xl text-moon-goldLight">{SAMPLE_PAYOUTS.length}</p>
          </div>
          <div className="rounded-xl bg-moon-bg/70 p-4">
            <span className="text-xs text-moon-cream/65">Total Facturado en Sede</span>
            <p className="mt-1 font-serif text-2xl text-moon-cream">
              ${totalServicesBilled.toLocaleString('es-CO')}
            </p>
          </div>
          <div className="rounded-xl bg-moon-bg/70 p-4">
            <span className="text-xs text-moon-cream/65">Comisión Neta Estilista</span>
            <p className="mt-1 font-serif text-2xl font-bold text-moon-gold">
              ${totalToPaySpecialist.toLocaleString('es-CO')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
