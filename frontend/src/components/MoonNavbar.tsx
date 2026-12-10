import React from 'react';

export function MoonNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-moon-gold/25 bg-moon-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Emblema minimalista inspirado en la luna dorada */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-moon-gold/60 bg-moon-card shadow-[0_0_15px_rgba(212,175,55,0.2)]">
            <svg className="h-6 w-6 text-moon-gold" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
            </svg>
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold tracking-wider text-moon-goldLight">
              Moon Nails Studio
            </h1>
            <p className="text-[10px] tracking-[0.25em] text-moon-cream/70 uppercase">
              Manicure • Pedicure • Spa
            </p>
          </div>
        </div>

        <a
          href="#agendar"
          className="rounded-full border border-moon-gold bg-moon-gold px-5 py-2 text-xs font-semibold tracking-wide text-moon-bg transition hover:bg-moon-goldLight"
        >
          Reservar Cita
        </a>
      </div>
    </header>
  );
}
