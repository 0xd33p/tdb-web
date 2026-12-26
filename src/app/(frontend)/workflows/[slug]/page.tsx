import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/site/JsonLd'
import { hasVideos, Videos } from '@/components/site/Videos'
import { formatPrice } from '@/lib/price'
import { baseUrl } from '@/lib/seo'
import { getSite, photo } from '@/lib/site'
import { getWorkflow } from '@/lib/workflows'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const workflow = await getWorkflow((await params).slug)
  if (!workflow) return {}
  const cover = photo(workflow.cover)
  return {
    title: workflow.title,
    description: workflow.summary,
    alternates: { canonical: `/workflows/${workflow.slug}` },
    ...(cover && {
      openGraph: { title: workflow.title, description: workflow.summary, images: cover.src },
    }),
  }
}

export default async function WorkflowPage({ params }: Props) {
  const workflow = await getWorkflow((await params).slug)
  if (!workflow) notFound()

  const cover = photo(workflow.cover)
  const base = baseUrl((await getSite()).siteUrl)
  const facts = [
    ['Đầu vào', workflow.input],
    ['Đầu ra', workflow.output],
    ['Yêu cầu', workflow.requirements],
    ['Chi phí mỗi video', workflow.costPerVideo],
    ['Thời gian mỗi video', workflow.timePerVideo],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <article className="flex flex-col gap-14 pt-8">
      <JsonLd
        data={{
          '@type': 'Product',
          name: workflow.title,
          description: workflow.summary,
          image: cover ? `${base}${cover.src}` : undefined,
          offers: {
            '@type': 'Offer',
            price: workflow.price,
            priceCurrency: 'VND',
            // Not on sale until checkout exists (DIN-31..33).
            availability: 'https://schema.org/PreOrder',
            url: `${base}/workflows/${workflow.slug}`,
          },
        }}
      />
      {Boolean(workflow.faq?.length) && (
        <JsonLd
          data={{
            '@type': 'FAQPage',
            mainEntity: workflow.faq?.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }}
        />
      )}
      <header className={`grid items-center gap-8 ${cover ? 'md:grid-cols-2' : ''}`}>
        <div className="flex max-w-xl flex-col items-start gap-4">
          <h1 className="text-4xl font-bold tracking-tight text-balance">{workflow.title}</h1>
          <p className="text-lg text-neutral-600">{workflow.summary}</p>
          <p className="text-2xl font-bold">{formatPrice(workflow.price)}</p>
          {/* Checkout arrives with DIN-31..33; until then the button leads to the sign-up form. */}
          <Link
            href="/#dang-ky"
            className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white"
          >
            Sắp mở bán: nhận thông báo
          </Link>
        </div>
        {cover && (
          <Image
            {...cover}
            alt={cover.alt}
            priority
            sizes="(min-width: 768px) 480px, 100vw"
            className="w-full rounded-2xl object-cover"
          />
        )}
      </header>

      {hasVideos(workflow.demoVideos) && (
        <section className="flex flex-col gap-5">
          <h2 className="text-2xl font-bold">Video demo</h2>
          <Videos videos={workflow.demoVideos} />
        </section>
      )}

      {workflow.description && (
        <RichText data={workflow.description} className="rich-text max-w-2xl" />
      )}

      {facts.length > 0 && (
        <section className="flex max-w-2xl flex-col gap-5">
          <h2 className="text-2xl font-bold">Thông tin</h2>
          <dl className="divide-y divide-neutral-200 border-y border-neutral-200">
            {facts.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="font-medium">{label}</dt>
                <dd className="whitespace-pre-line text-neutral-600">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {Boolean(workflow.faq?.length) && (
        <section className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-2xl font-bold">Câu hỏi thường gặp</h2>
          {workflow.faq?.map((item) => (
            <details key={item.id} className="border-b border-neutral-200 py-3">
              <summary className="cursor-pointer font-medium">{item.question}</summary>
              <p className="pt-2 whitespace-pre-line text-neutral-600">{item.answer}</p>
            </details>
          ))}
        </section>
      )}
    </article>
  )
}
