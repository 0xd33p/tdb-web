import type { MetadataRoute } from 'next'

import { policies } from '@/shared/policies'
import { getPosts } from '@/features/posts'
import { baseUrl } from '@/lib/seo'
import { isInstalled } from '@/features/setup'
import { getSite } from '@/shared/site'
import { getWorkflows } from '@/features/workflows'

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
