import config from '@payload-config'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'

import { Hero } from '@/components/site/Hero'
import { PostGrid } from '@/components/site/PostGrid'
import { Section } from '@/components/site/Section'
import { SubscribeForm } from '@/components/site/SubscribeForm'
import { hasVideos, Videos } from '@/components/site/Videos'
import { WorkflowList } from '@/components/site/WorkflowList'
import { homeCopy, workflowParts } from '@/lib/home'
import { photos } from '@/lib/photos'
import { getPosts } from '@/lib/posts'
import { getSite, photo } from '@/lib/site'
import { getWorkflows } from '@/lib/workflows'

export const metadata: Metadata = { alternates: { canonical: '/' } }

type Props = { searchParams: Promise<{ 'chu-de'?: string }> }

export default async function HomePage({ searchParams }: Props) {
  const marketing = await (await getPayload({ config })).findGlobal({ slug: 'marketing' })
  const { 'chu-de': topic } = await searchParams
  const [site, allWorkflows, posts] = await Promise.all([getSite(), getWorkflows(), getPosts()])
  const copy = homeCopy(site)
  // Featured first; otherwise keep the order set in /admin.
  const workflows = allWorkflows.sort((a, b) => Number(b.featured) - Number(a.featured))

  return (
    <>
      <Hero
        label={copy.label}
        title={copy.title}
        text={copy.text}
        portrait={photo(site.heroPhoto) ?? photos.hero}
      />

      <Section labelledBy="about-title" className="grid gap-6 lg:grid-cols-2 lg:gap-16">
        <h2 id="about-title" className="display-2">
          {copy.aboutTitle}
        </h2>
        <p className="text-lg leading-relaxed whitespace-pre-line text-muted">{copy.aboutText}</p>
      </Section>

      <Section
        id="workflows"
        labelledBy="workflows-title"
        tone="panel"
        className="flex flex-col gap-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 id="workflows-title" className="display-2">
            Workflow theo chủ đề
          </h2>
          {workflows.length > 0 && (
            <Link href="/workflows" className="btn btn-line bg-paper text-sm">
              Xem tất cả <span aria-hidden>→</span>
            </Link>
          )}
        </div>
        {workflows.length > 0 ? (
          <WorkflowList workflows={workflows} selected={topic} path="/" hash="#workflows" />
        ) : (
          <div className="flex flex-col items-start gap-5 rounded-xl border border-line bg-paper p-6 md:p-8">
            <p className="text-lg">
              Workflow đầu tiên đang được chuẩn bị. Để lại email, tôi báo khi mở bán.
            </p>
            <Link href="#dang-ky" className="btn btn-gold">
              Nhận thông báo
            </Link>
          </div>
        )}
      </Section>

      {/* The laptop is cut at the photo's right edge, so it has to touch the frame. */}
      <section
        aria-labelledby="parts-title"
        className="grid border-b border-line lg:grid-cols-[1.1fr_1fr]"
      >
        <div className="flex flex-col justify-center gap-8 px-5 py-14 md:px-11 md:py-20">
          <h2 id="parts-title" className="display-2">
            Bên trong một workflow
          </h2>
          <ol className="divide-y divide-line border-y border-line">
            {workflowParts.map((part, index) => (
              <li key={part.title} className="grid grid-cols-[2.5rem_1fr] gap-y-1 py-5">
                <span aria-hidden className="pt-1 font-mono text-sm text-muted">
                  0{index + 1}
                </span>
                <h3 className="text-xl font-bold">{part.title}</h3>
                <p className="col-start-2 text-muted">{part.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex items-end justify-end pl-5 lg:pt-14">
          <Image
            {...photos.work}
            alt={photos.work.alt}
            sizes="(min-width: 1024px) 512px, 100vw"
            className="w-full max-w-lg"
          />
        </div>
      </section>

      {hasVideos(site.demoVideos) && (
        <Section labelledBy="demo" className="flex flex-col gap-8">
          <h2 id="demo" className="display-2">
            Video làm bằng workflow
          </h2>
          <Videos videos={site.demoVideos} />
        </Section>
      )}

      {posts.length > 0 && (
        <Section labelledBy="posts-title" className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <h2 id="posts-title" className="display-2">
              Bài viết mới
            </h2>
            <Link href="/blog" className="btn btn-line text-sm">
              Xem blog <span aria-hidden>→</span>
            </Link>
          </div>
          <PostGrid posts={posts.slice(0, 6)} />
        </Section>
      )}

      <section
        aria-labelledby="hello-title"
        className="grid border-b border-line lg:grid-cols-[1fr_1.2fr]"
      >
        <div className="order-last flex items-end justify-center px-5 lg:order-first lg:pt-16 lg:pl-11">
          <Image
            {...photos.hello}
            alt={photos.hello.alt}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="w-full max-w-md"
          />
        </div>
        <div className="flex flex-col justify-center gap-6 px-5 pt-14 pb-10 md:px-11 lg:py-20">
          <h2 id="hello-title" className="display-2">
            Chào, tôi là người làm {site.siteName || 'thedeepbuild'}
          </h2>
          <p className="text-lg leading-relaxed text-muted">
            Tôi dùng AI Agent cho công việc của mình, rồi đóng gói những gì chạy được thành workflow.{' '}
            <Link href="/gioi-thieu" className="text-ink underline underline-offset-4">
              Xem thêm về tôi
            </Link>
          </p>
          <div
            id="dang-ky"
            className="flex scroll-mt-32 flex-col gap-4 rounded-xl border border-line bg-panel p-5 md:p-7"
          >
            <h3 className="text-xl font-bold">Đăng ký nhận tin</h3>
            <p className="text-muted">
              Để lại email để biết khi workflow mở bán. Mỗi thư đều có liên kết huỷ.
            </p>
            {marketing.giftTitle && marketing.giftUrl && (
              <p className="font-medium">Quà tặng khi đăng ký: {marketing.giftTitle}</p>
            )}
            <SubscribeForm />
          </div>
        </div>
      </section>
    </>
  )
}
