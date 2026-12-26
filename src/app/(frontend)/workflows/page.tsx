import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { Section } from '@/components/site/Section'
import { WorkflowList } from '@/components/site/WorkflowList'
import { photos } from '@/lib/photos'
import { getWorkflows } from '@/lib/workflows'

const description = 'Workflow AI làm video, tải về và chạy bằng Claude hoặc Codex.'

export const metadata: Metadata = {
  title: 'Workflows',
  description,
  alternates: { canonical: '/workflows' },
}

type Props = { searchParams: Promise<{ 'chu-de'?: string }> }

export default async function WorkflowsPage({ searchParams }: Props) {
  const { 'chu-de': topic } = await searchParams
  const workflows = await getWorkflows()

  return (
    <>
      <header className="grid grid-cols-[1fr_auto] border-b border-line px-5 md:px-11">
        <div className="flex max-w-xl flex-col gap-4 py-14 md:py-20">
          <h1 className="display-1">Workflows</h1>
          <p className="text-lg leading-relaxed text-muted">{description}</p>
        </div>
        <Image
          {...photos.workflows}
          alt=""
          priority
          sizes="320px"
          className="mt-8 hidden h-72 w-auto self-end md:block"
        />
      </header>
      <Section tone="panel">
        {workflows.length > 0 ? (
          <WorkflowList workflows={workflows} selected={topic} path="/workflows" />
        ) : (
          <div className="flex flex-col items-start gap-5 rounded-xl border border-line bg-paper p-6 md:p-8">
            <p className="text-lg">Workflow đầu tiên đang được chuẩn bị.</p>
            <Link href="/#dang-ky" className="btn btn-gold">
              Đăng ký để được báo khi mở bán
            </Link>
          </div>
        )}
      </Section>
    </>
  )
}
