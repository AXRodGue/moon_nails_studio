"use client";
import React, { useState } from "react";
import Link from "next/link";
import { AdminDashboard } from "@/components/AdminDashboard";

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "2026") {
      setAuthorized(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-moon-bg text-moon-cream">
      <header className="border-b border-moon-gold/35 bg-moon-card/95 px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/moon-logo-hero.png"
              alt="Moon Nails Studio"
              className="h-9 w-9 rounded-full border border-moon-gold/70 object-cover"
            />
            <span className="font-serif text-lg font-semibold text-moon-goldLight">
              Moon Nails Studio
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-full border border-moon-goldLight/60 px-4 py-1.5 text-xs text-moon-goldLight hover:bg-moon-sage"
          >
            ← Volver a la Web
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {!authorized ? (
          <div className="mx-auto mt-10 max-w-sm rounded-3xl border border-moon-gold/50 bg-moon-card p-7 text-center shadow-2xl">
            <span className="text-xs tracking-[0.25em] text-moon-goldLight uppercase">
              Acceso Restringido
            </span>
            <h1 className="mt-1 font-serif text-2xl text-moon-cream">Panel de Estilistas</h1>
            <p className="mt-2 text-xs text-moon-cream/80">
              Ingresa el PIN del estudio para gestionar clientas y sellar fases lunares.
            </p>

            {error && (
              <p className="mt-3 rounded-xl border border-red-300/60 bg-red-950/70 py-2 text-xs text-red-100">
                PIN incorrecto. Intenta nuevamente.
              </p>
            )}

            <form onSubmit={handleUnlock} className="mt-5 space-y-3">
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN de acceso (2026)"
                className="w-full rounded-xl border border-moon-gold/50 bg-moon-bg px-4 py-2.5 text-center text-sm tracking-widest text-moon-cream focus:border-moon-goldLight focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-moon-gold py-2.5 text-xs font-semibold tracking-wider text-moon-card uppercase hover:bg-moon-goldLight"
              >
                Ingresar al Panel
              </button>
            </form>
          </div>
        ) : (
          <AdminDashboard />
        )}
      </main>
    </div>
  );
}
