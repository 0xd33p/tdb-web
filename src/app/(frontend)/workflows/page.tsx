import type { Metadata } from 'next'
import Link from 'next/link'

import { WorkflowGrid } from '@/components/site/WorkflowGrid'
import { getWorkflows } from '@/lib/workflows'

export const metadata: Metadata = {
  title: 'Workflows',
  description: 'Workflow AI làm video, tải về và chạy bằng Claude hoặc Codex.',
  alternates: { canonical: '/workflows' },
}

export default async function WorkflowsPage() {
  const workflows = await getWorkflows()

  return (
    <div className="flex flex-col gap-8 pt-8">
      <h1 className="text-4xl font-bold tracking-tight">Workflows</h1>
      {workflows.length > 0 ? (
        <WorkflowGrid workflows={workflows} />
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
