'use client';
import React, { useEffect, useState } from 'react';

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-moon-gold/50 bg-moon-card p-4 shadow-2xl">
      <div>
        <p className="font-serif text-base font-semibold text-moon-goldLight">
          Instala Moon Nails App
        </p>
        <p className="text-xs text-moon-cream/75">
          Accede rápido a tus citas y fases lunares desde tu inicio.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsVisible(false)}
          className="px-2 py-1 text-xs text-moon-cream/60 hover:text-moon-cream"
        >
          Luego
        </button>
        <button
          onClick={handleInstallClick}
          className="rounded-full bg-moon-gold px-4 py-1.5 text-xs font-semibold text-moon-bg hover:bg-moon-goldLight"
        >
          Instalar
        </button>
      </div>
    </div>
  );
}
