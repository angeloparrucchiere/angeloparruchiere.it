import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { PublicShell } from '@/components/sito/public-shell'

export const metadata: Metadata = {
  title: {
    default: 'Angeloparruchiere - Salone di parrucchiere',
    template: '%s | Angeloparruchiere',
  },
}

export default async function SitoLayout({ children }: { children: React.ReactNode }) {
  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <PublicShell>{children}</PublicShell>
    </NextIntlClientProvider>
  )
}