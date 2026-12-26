import type { Metadata } from 'next'

import { PostGrid } from '@/components/site/PostGrid'
import { Section } from '@/components/site/Section'
import { getPosts } from '@/lib/posts'

const description = 'Ghi chép về làm video bằng AI và mỗi ngày tốt hơn một chút.'

export const metadata: Metadata = {
  title: 'Blog',
  description,
  alternates: { canonical: '/blog' },
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <>
      <header className="flex flex-col gap-4 border-b border-line px-5 py-14 md:px-11 md:py-20">
        <h1 className="display-1">Blog</h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted">{description}</p>
      </header>
      <Section>
        {posts.length > 0 ? (
          <PostGrid posts={posts} />
        ) : (
          <p className="text-lg text-muted">Bài đầu tiên đang được viết.</p>
        )}
      </Section>
    </>
  )
}
