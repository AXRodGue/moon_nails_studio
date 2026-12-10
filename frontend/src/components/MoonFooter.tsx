export function MoonFooter({ socialLinks }: { socialLinks: Record<string, string> }) {
  const formatUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    return /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
  };

  return (
    <footer className="mt-16 border-t border-moon-gold/25 bg-moon-bg py-10 text-center">
      <p className="font-serif text-xl text-moon-goldLight">Moon Nails Studio</p>
      <p className="mt-1 text-xs text-moon-cream/60">Síguenos y comparte tu brillo lunar</p>

      <div className="mt-5 flex flex-wrap justify-center gap-4">
        {Object.entries(socialLinks).map(([network, url]) => {
          const href = formatUrl(url);
          return href ? (
            <a
              key={network}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-moon-gold/40 px-4 py-1.5 text-xs capitalize text-moon-goldLight transition hover:border-moon-gold hover:bg-moon-gold hover:text-moon-bg"
            >
              {network}
            </a>
          ) : null;
        })}
      </div>
    </footer>
  );
}