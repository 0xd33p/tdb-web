import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'

import { JsonLd } from '@/shared/components/JsonLd'
import { homeCopy } from '@/shared/home'
import { photos } from '@/shared/photos'
import { baseUrl } from '@/lib/seo'
import { getSite, photo } from '@/shared/site'

export const metadata: Metadata = { title: 'Giới thiệu', alternates: { canonical: '/gioi-thieu' } }

export default async function AboutPage() {
  const site = await getSite()
  const portrait = photo(site.avatar) ?? photos.about
  const copy = homeCopy(site)

  const base = baseUrl(site.siteUrl)

  return (
    <article className="grid border-b border-line lg:min-h-[40rem] lg:grid-cols-2">
      <JsonLd
        data={{
          '@type': 'Person',
          name: site.siteName,
          url: `${base}/gioi-thieu`,
          image: `${base}${portrait.src}`,
          sameAs: [site.youtube, site.tiktok, site.facebook].filter(Boolean),
        }}
      />
      <div className="flex items-end justify-center bg-panel px-5 pt-12 lg:order-last lg:border-l lg:border-line">
        <Image
          {...portrait}
          alt={portrait.alt}
          priority
          sizes="(min-width: 1024px) 520px, 100vw"
          className="w-full max-w-sm lg:max-w-lg"
        />
      </div>
      <div className="flex flex-col justify-center gap-6 px-5 py-14 md:px-11 md:py-20">
        <h1 className="display-1">Giới thiệu</h1>
        {site.bio ? (
          <RichText data={site.bio} className="rich-text max-w-2xl" />
        ) : (
          <p className="max-w-xl text-lg leading-relaxed text-muted">{copy.text}</p>
        )}
      </div>
    </article>
  )
}
