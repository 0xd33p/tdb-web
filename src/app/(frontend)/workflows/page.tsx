import type { Metadata } from 'next'
import Link from 'next/link'

import { WorkflowList } from '@/components/site/WorkflowList'
import { getWorkflows } from '@/lib/workflows'

export const metadata: Metadata = {
  title: 'Workflows',
  description: 'Workflow AI làm video, tải về và chạy bằng Claude hoặc Codex.',
  alternates: { canonical: '/workflows' },
}

type Props = { searchParams: Promise<{ 'chu-de'?: string }> }

export default async function WorkflowsPage({ searchParams }: Props) {
  const { 'chu-de': topic } = await searchParams
  const workflows = await getWorkflows()

  return (
    <div className="flex flex-col gap-8 pt-8">
      <h1 className="text-4xl font-bold tracking-tight">Workflows</h1>
      {workflows.length > 0 ? (
        <WorkflowList workflows={workflows} selected={topic} path="/workflows" />
      ) : (
        <p className="text-neutral-600">
          Đang chuẩn bị.{' '}
          <Link href="/#dang-ky" className="underline">
            Đăng ký để được báo khi mở bán
          </Link>
          .
        </p>
      )}
    </div>
  )
}
