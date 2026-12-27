import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    resolveAlias: {
      'next-intl/config': './i18n/request.ts',
    },
  },
  // Vecchi indirizzi: tutto l'accesso ora passa da /area-privata. La query (?next=) passa da sola.
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true })
    return [
      to('/accedi', '/area-privata'),
      to('/registrati', '/area-privata/registrati'),
      to('/password-dimenticata', '/area-privata/password-dimenticata'),
      to('/reset-password', '/area-privata/reset-password'),
      to('/area-clienti', '/area-privata/cliente'),
      to('/area-clienti/:path*', '/area-privata/cliente/:path*'),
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