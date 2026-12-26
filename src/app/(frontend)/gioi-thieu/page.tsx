import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'

import { getSite, photo } from '@/lib/site'

export const metadata: Metadata = { title: 'Giới thiệu', alternates: { canonical: '/gioi-thieu' } }

export default async function AboutPage() {
  const site = await getSite()
  const portrait = photo(site.avatar)

  return (
    <article className="flex flex-col gap-10 pt-8 md:flex-row md:items-start">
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
