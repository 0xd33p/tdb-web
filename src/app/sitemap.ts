import type { MetadataRoute } from 'next'

import { policies } from '@/lib/policies'
import { getPosts } from '@/lib/posts'
import { baseUrl } from '@/lib/seo'
import { isInstalled } from '@/lib/setup/installed'
import { getSite } from '@/lib/site'
import { getWorkflows } from '@/lib/workflows'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!(await isInstalled())) return []
  const base = baseUrl((await getSite()).siteUrl)
  const [workflows, posts] = await Promise.all([getWorkflows(), getPosts()])

  return [
    ...['/', '/gioi-thieu', '/workflows', '/khoa-hoc', '/blog', ...Object.values(policies).map((p) => p.path)].map(
      (path) => ({ url: `${base}${path}` }),
    ),
    ...workflows.map((w) => ({ url: `${base}/workflows/${w.slug}`, lastModified: w.updatedAt })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ]
}
