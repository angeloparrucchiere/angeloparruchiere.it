import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'
import { SITE_IS_PUBLIC, SITE_URL } from '@/lib/site'
import { getLocale } from 'next-intl/server'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Angeloparruchiere - Salone di parrucchiere',
    template: '%s | Angeloparruchiere',
  },
  description:
    'Salone di parrucchiere per uomo e donna: taglio, barba, colore, piega e trattamenti. Prenotazioni online e area clienti.',
  applicationName: 'Angeloparruchiere',
  // Prima del lancio il sito resta fuori dai motori di ricerca.
  robots: SITE_IS_PUBLIC ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: 'website',
    locale: 'it_IT',
    url: SITE_URL,
    siteName: 'Angeloparruchiere',
    title: 'Angeloparruchiere - Salone di parrucchiere',
    description: 'Taglio, barba, colore e trattamenti. Prenota online.',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0b',
  width: 'device-width',
  initialScale: 1,
}

type Props = {
  children: React.ReactNode
}

export default async function RootLayout({ children }: Props) {
  const locale = await getLocale()

  return (
    <html lang={locale} className={`${inter.variable} ${cormorant.variable}`}>
      <body className='font-sans'>{children}</body>
    </html>
  )
}