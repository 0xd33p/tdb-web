import type { Metadata } from 'next'
import Link from 'next/link'

import { formatDate } from '@/lib/date'
import { getPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Ghi chép về làm video bằng AI và mỗi ngày tốt hơn một chút.',
  alternates: { canonical: '/blog' },
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <div className="flex max-w-2xl flex-col gap-8 pt-8">
      <h1 className="text-4xl font-bold tracking-tight">Blog</h1>
      {posts.length === 0 && <p className="text-neutral-600">Bài đầu tiên đang được viết.</p>}
      <ul className="divide-y divide-neutral-200">
        {posts.map((post) => (
          <li key={post.id} className="py-5">
            <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-1">
              <h2 className="text-xl font-bold group-hover:underline">{post.title}</h2>
              {post.publishedAt && (
                <time dateTime={post.publishedAt} className="text-sm text-neutral-500">
                  {formatDate(post.publishedAt)}
                </time>
              )}
              <p className="text-neutral-600">{post.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
