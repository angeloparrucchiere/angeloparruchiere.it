import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

const PAGES = ['', '/servizi', '/apertura', '/contatti', '/prenota', '/privacy', '/cookie']

export default function sitemap(): MetadataRoute.Sitemap {
  return ['it', 'en'].flatMap((locale) =>
    PAGES.map((page) => ({
      url: `${SITE_URL}/${locale}${page}`,
      changeFrequency: 'monthly' as const,
      priority: page === '' ? 1 : 0.6,
    })),
  )
}
