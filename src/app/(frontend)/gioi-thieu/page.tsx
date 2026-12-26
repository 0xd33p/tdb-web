import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'

import { JsonLd } from '@/components/site/JsonLd'
import { baseUrl } from '@/lib/seo'
import { getSite, photo } from '@/lib/site'

export const metadata: Metadata = { title: 'Giới thiệu', alternates: { canonical: '/gioi-thieu' } }

export default async function AboutPage() {
  const site = await getSite()
  const portrait = photo(site.avatar)

  const base = baseUrl(site.siteUrl)

  return (
    <article className="flex flex-col gap-10 pt-8 md:flex-row md:items-start">
      <JsonLd
        data={{
          '@type': 'Person',
          name: site.siteName,
          url: `${base}/gioi-thieu`,
          image: portrait ? `${base}${portrait.src}` : undefined,
          sameAs: [site.youtube, site.tiktok, site.facebook].filter(Boolean),
        }}
      />
      {portrait && (
        <Image
          {...portrait}
          alt={portrait.alt}
          priority
          sizes="(min-width: 768px) 280px, 100vw"
          className="w-full max-w-70 rounded-2xl object-cover"
        />
      )}
      <div className="flex max-w-2xl flex-col gap-5">
        <h1 className="text-4xl font-bold tracking-tight">Giới thiệu</h1>
        {site.bio ? (
          <RichText data={site.bio} className="rich-text" />
        ) : (
          <p className="text-neutral-600">{site.description || 'Đang cập nhật.'}</p>
        )}
      </div>
    </article>
  )
}
