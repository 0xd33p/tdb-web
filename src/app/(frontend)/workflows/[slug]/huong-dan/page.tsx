import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { hasBought } from '@/features/orders'
import { findAnyWorkflow } from '@/features/workflows'
import { CopyBlock } from '@/shared/components/CopyBlock'
import { Section } from '@/shared/components/Section'
import { Videos } from '@/shared/components/Videos'

type Props = { params: Promise<{ slug: string }> }

export const metadata: Metadata = { title: 'Hướng dẫn sử dụng', robots: { index: false } }

export default async function GuidePage({ params }: Props) {
  const workflow = await findAnyWorkflow((await params).slug)
  if (!workflow) notFound()

  const payload = await getPayload({ config })
  // An admin sees everything, to check the text while writing it.
  const { user } = await payload.auth({ headers: await headers() })
  const full = Boolean(user) || (await hasBought(workflow.id))
  // A hidden workflow stays readable for the people who already paid for it.
  if (!workflow.published && !full) notFound()

  const steps = workflow.guide ?? []
  if (steps.length === 0) notFound()
  const page = `/workflows/${workflow.slug}`

  return (
    <article>
      <Section>
        <div className="flex max-w-3xl flex-col items-start gap-4">
          <p className="eyebrow">Hướng dẫn sử dụng</p>
          <h1 className="display-2">{workflow.title}</h1>
          {full ? (
            <p className="text-muted">Làm lần lượt từ bước 1.</p>
          ) : (
            <>
              <p className="text-muted">
                Bạn đang xem trước. Mua workflow để mở toàn bộ {steps.length} bước.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={page} className="btn btn-gold">
                  Xem workflow và mua
                </Link>
                <Link
                  href={`/tai-khoan?next=${encodeURIComponent(`${page}/huong-dan`)}`}
                  className="btn btn-line"
                >
                  Đã mua: đăng nhập
                </Link>
              </div>
            </>
          )}
        </div>
      </Section>

      <Section className="grid gap-10 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Mục lục" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="flex flex-col gap-2">
            {steps.map((step, i) => (
              <li key={step.id}>
                <a href={`#buoc-${i + 1}`} className="text-muted hover:text-ink">
                  {i + 1}. {step.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <ol className="flex min-w-0 flex-col gap-12">
          {steps.map((step, i) => (
            <li key={step.id} id={`buoc-${i + 1}`} className="flex scroll-mt-24 flex-col gap-4">
              <p className="eyebrow">Bước {i + 1}</p>
              <h2 className="text-2xl font-bold tracking-tight">{step.title}</h2>
              {full || step.free ? (
                <>
                  {step.content && <RichText data={step.content} className="rich-text" />}
                  {step.command && <CopyBlock text={step.command} />}
                  {step.video && <Videos videos={[{ title: step.title, url: step.video }]} />}
                </>
              ) : (
                <p className="rounded-xl border border-dashed border-edge p-4 text-muted">
                  Nội dung dành cho người đã mua.
                </p>
              )}
            </li>
          ))}
        </ol>
      </Section>
    </article>
  )
}
