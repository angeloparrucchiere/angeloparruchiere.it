import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    resolveAlias: {
      'next-intl/config': './i18n/request.ts',
    },
  },
  // Vecchi indirizzi. Clienti: la web app del sito pubblico. Salone: il gestionale in /area-privata.
  // La query (?next=) passa da sola.
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true })
    return [
      to('/anteprima', '/it'),
      to('/anteprima/:path*', '/it/:path*'),
      to('/accedi', '/area-privata'),
      to('/registrati', '/it/account'),
      to('/area-privata/registrati', '/it/account'),
      to('/password-dimenticata', '/area-privata/password-dimenticata'),
      to('/reset-password', '/area-privata/reset-password'),
      to('/area-clienti', '/it/account'),
      to('/area-clienti/:path*', '/it/appuntamenti'),
      to('/area-privata/cliente', '/it/account'),
      to('/area-privata/cliente/:path*', '/it/appuntamenti'),
      to('/agenda', '/area-privata/salone'),
      to('/agenda/home', '/area-privata/salone'),
      to('/agenda/calendario', '/area-privata/salone/calendario'),
      to('/staff', '/area-privata/salone'),
      to('/staff/login', '/area-privata'),
      to('/staff/prenotazioni', '/area-privata/salone/prenotazioni'),
      to('/staff/:path*', '/area-privata/salone'),
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig