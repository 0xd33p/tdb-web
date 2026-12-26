import type { Metadata } from 'next'
import Link from 'next/link'

import { Hero } from '@/components/site/Hero'
import { SubscribeForm } from '@/components/site/SubscribeForm'
import { hasVideos, Videos } from '@/components/site/Videos'
import { WorkflowList } from '@/components/site/WorkflowList'
import { homeCopy } from '@/lib/home'
import { getSite, photo } from '@/lib/site'
import { getWorkflows } from '@/lib/workflows'

export const metadata: Metadata = { alternates: { canonical: '/' } }

type Props = { searchParams: Promise<{ 'chu-de'?: string }> }

export default async function HomePage({ searchParams }: Props) {
  const { 'chu-de': topic } = await searchParams
  const site = await getSite()
  const copy = homeCopy(site)
  // Featured first; otherwise keep the order set in /admin.
  const workflows = (await getWorkflows()).sort((a, b) => Number(b.featured) - Number(a.featured))

  return (
    <div className="theme-dark flex flex-col gap-24">
      <Hero
        label={copy.label}
        title={copy.title}
        text={copy.text}
        portrait={photo(site.heroPhoto)}
      />

      <section className="grid gap-6 border-y border-white/10 py-14 md:grid-cols-2 md:gap-12">
        <h2 className="text-3xl font-bold tracking-tight text-balance">{copy.aboutTitle}</h2>
        <div className="flex flex-col items-start gap-4">
          <p className="whitespace-pre-line text-neutral-400">{copy.aboutText}</p>
          <Link href="/gioi-thieu" className="underline underline-offset-4">
            Xem thêm về tôi
          </Link>
        </div>
      </section>

      <section id="workflows" aria-labelledby="workflows-title" className="flex flex-col gap-6">
        <h2 id="workflows-title" className="text-2xl font-bold">
          Workflow theo chủ đề
        </h2>
        {workflows.length > 0 ? (
          <WorkflowList workflows={workflows} selected={topic} path="/" hash="#workflows" />
        ) : (
          <p className="text-neutral-400">Đang chuẩn bị.</p>
        )}
      </section>

      {hasVideos(site.demoVideos) && (
        <section aria-labelledby="demo" className="flex flex-col gap-6">
          <h2 id="demo" className="text-2xl font-bold">
            Video làm bằng workflow
          </h2>
          <Videos videos={site.demoVideos} />
        </section>
      )}

      <section id="dang-ky" className="flex max-w-xl flex-col gap-3">
        <h2 className="text-2xl font-bold">Đăng ký nhận tin</h2>
        <p className="text-neutral-400">
          Để lại email để biết khi workflow mở bán. Muốn huỷ, trả lời bất kỳ thư nào.
        </p>
        <SubscribeForm />
      </section>
    </div>
  )
}
