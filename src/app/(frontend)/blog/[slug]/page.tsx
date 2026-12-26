import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/shared/components/JsonLd'
import { formatDate } from '@/lib/date'
import { getPost } from '@/features/posts'
import { baseUrl } from '@/lib/seo'
import { getSite, photo } from '@/shared/site'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  const cover = photo(post.cover)
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      locale: 'vi_VN',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt ?? undefined,
      images: cover?.src,
    },
  }
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug)
  if (!post) notFound()

  const site = await getSite()
  const base = baseUrl(site.siteUrl)
  const cover = photo(post.cover)

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-14 md:py-20">
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          image: cover ? `${base}${cover.src}` : undefined,
          mainEntityOfPage: `${base}/blog/${post.slug}`,
          author: { '@type': 'Person', name: site.siteName, url: `${base}/gioi-thieu` },
        }}
      />
      <header className="flex flex-col-reverse gap-4">
        <h1 className="display-2">{post.title}</h1>
        {post.publishedAt && (
          <time dateTime={post.publishedAt} className="eyebrow">
            {formatDate(post.publishedAt)}
          </time>
        )}
      </header>
      {cover && (
        <Image
          {...cover}
          alt={cover.alt}
          priority
          sizes="(min-width: 768px) 728px, 100vw"
          className="w-full rounded-xl border border-line object-cover"
        />
      )}
      <RichText data={post.content} className="rich-text" />
    </article>
  )
}
