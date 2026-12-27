import type { MetadataRoute } from 'next'
import { SITE_IS_PUBLIC, SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (!SITE_IS_PUBLIC) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/agenda', '/staff', '/area-clienti', '/api', '/anteprima'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
