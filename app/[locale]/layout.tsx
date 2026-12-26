import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { routing } from '@/next-intl.config'
import { PublicShell } from '@/components/sito/public-shell'

export const metadata: Metadata = {
  title: {
    default: 'Angeloparruchiere - Salone di parrucchiere',
    template: '%s | Angeloparruchiere',
  },
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function SitoLayout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <PublicShell>{children}</PublicShell>
    </NextIntlClientProvider>
  )
}
