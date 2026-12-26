import type { MetadataRoute } from 'next'

import { baseUrl } from '@/lib/seo'

// SERVER_URL is only known at run time.
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const base = baseUrl()
  return {
    // Uploaded images live under /api/media and must stay crawlable.
    rules: { userAgent: '*', allow: ['/', '/api/media/'], disallow: ['/admin', '/setup', '/api/'] },
    sitemap: base ? `${base}/sitemap.xml` : undefined,
  }
}
