import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { BuyButton } from '@/features/orders'
import { JsonLd } from '@/shared/components/JsonLd'
import { Section } from '@/shared/components/Section'
import { hasVideos, Videos } from '@/shared/components/Videos'
import { paymentConfig } from '@/features/orders'
import { formatPrice } from '@/lib/price'
import { baseUrl } from '@/lib/seo'
import { getSite, photo } from '@/shared/site'
import { getWorkflow } from '@/features/workflows'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ ma?: string }>
}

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

export default async function WorkflowPage({ params, searchParams }: Props) {
  const workflow = await getWorkflow((await params).slug)
  if (!workflow) notFound()

  const cover = photo(workflow.cover)
  const base = baseUrl((await getSite()).siteUrl)
  const salesOpen =
    Boolean(workflow.fileKey) &&
    Boolean((await paymentConfig(await getPayload({ config })))?.salesOpen)
  const facts = [
    ['Đầu vào', workflow.input],
    ['Đầu ra', workflow.output],
    ['Yêu cầu', workflow.requirements],
    ['Chi phí mỗi video', workflow.costPerVideo],
    ['Thời gian mỗi video', workflow.timePerVideo],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <article>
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
            availability: `https://schema.org/${salesOpen ? 'InStock' : 'PreOrder'}`,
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
      <header
        className={`grid items-center gap-10 border-b border-line px-5 py-14 md:px-11 md:py-20 ${cover ? 'md:grid-cols-2' : ''}`}
      >
        <div className="flex max-w-xl flex-col items-start gap-5">
          {typeof workflow.topic === 'object' && workflow.topic && (
            <p className="eyebrow">{workflow.topic.name}</p>
          )}
          <h1 className="display-2">{workflow.title}</h1>
          <p className="text-lg leading-relaxed text-muted">{workflow.summary}</p>
          <p className="font-mono text-2xl font-medium">{formatPrice(workflow.price)}</p>
          <BuyButton workflow={workflow} badCoupon={(await searchParams).ma === 'loi'} />
        </div>
        {cover && (
          <Image
            {...cover}
            alt={cover.alt}
            priority
            sizes="(min-width: 768px) 620px, 100vw"
            className="w-full rounded-xl border border-line object-cover"
          />
        )}
      </header>

      {hasVideos(workflow.demoVideos) && (
        <Section tone="panel" className="flex flex-col gap-6">
          <h2 className="display-2">Video demo</h2>
          <Videos videos={workflow.demoVideos} />
        </Section>
      )}

      {workflow.description && (
        <Section>
          <RichText data={workflow.description} className="rich-text max-w-3xl" />
        </Section>
      )}

      {facts.length > 0 && (
        <Section className="grid gap-8 lg:grid-cols-2">
          <h2 className="display-2">Thông tin</h2>
          <dl className="divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="font-medium">{label}</dt>
                <dd className="whitespace-pre-line text-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {Boolean(workflow.faq?.length) && (
        <Section className="grid gap-8 lg:grid-cols-2">
          <h2 className="display-2">Câu hỏi thường gặp</h2>
          <div className="divide-y divide-line border-y border-line">
            {workflow.faq?.map((item) => (
              <details key={item.id} className="py-4">
                <summary className="cursor-pointer font-medium">{item.question}</summary>
                <p className="pt-2 whitespace-pre-line text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </Section>
      )}
    </article>
  )
}
