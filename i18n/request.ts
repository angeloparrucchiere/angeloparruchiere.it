import {getRequestConfig} from 'next-intl/server'
import {routing} from '@/next-intl.config'

type Locale = (typeof routing.locales)[number]

export default getRequestConfig(async ({requestLocale}) => {
  let locale = (await requestLocale) as Locale
  if (!routing.locales.includes(locale)) {
    locale = routing.defaultLocale
  }

  const messages = {
    it: () => import('@/messages/it.json').then(m => m.default),
    en: () => import('@/messages/en.json').then(m => m.default)
  }

  return {
    locale,
    messages: await messages[locale]()
  }
})