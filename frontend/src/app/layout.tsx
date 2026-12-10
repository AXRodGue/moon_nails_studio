import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Moon Nails Studio | Manicure, Pedicure & Spa',
  description: 'Reserva tu cita, acumula fases lunares y disfruta beneficios exclusivos.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Moon Nails',
  },
};

export const viewport: Viewport = {
  themeColor: '#233029',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-moon-bg text-moon-cream antialiased">
        {children}
      </body>
    </html>
  );
}
