import Image from 'next/image'
import Link from 'next/link'

import { formatDate } from '@/lib/date'
import { photo } from '@/shared/site'
import type { Post } from '@/payload-types'

export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => {
        const cover = photo(post.cover)
        return (
          <li key={post.id}>
            <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-2.5">
              {cover && (
                <Image
                  {...cover}
                  alt={cover.alt}
                  sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                  className="mb-1 aspect-video w-full rounded-xl border border-line object-cover"
                />
              )}
              {post.publishedAt && (
                <time dateTime={post.publishedAt} className="eyebrow">
                  {formatDate(post.publishedAt)}
                </time>
              )}
              <h3 className="text-lg leading-snug font-bold group-hover:underline">{post.title}</h3>
              <p className="text-muted">{post.excerpt}</p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
