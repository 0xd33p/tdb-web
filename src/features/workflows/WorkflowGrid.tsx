import Image from 'next/image'
import Link from 'next/link'

import { formatPrice } from '@/lib/price'
import { photo } from '@/shared/site'
import type { Workflow } from '@/payload-types'

export function WorkflowGrid({ workflows }: { workflows: Workflow[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {workflows.map((workflow) => {
        const cover = photo(workflow.cover)
        return (
          <li key={workflow.id}>
            <Link
              href={`/workflows/${workflow.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-paper transition-colors hover:border-ink"
            >
              {cover && (
                <Image
                  {...cover}
                  alt={cover.alt}
                  sizes="(min-width: 1024px) 430px, (min-width: 640px) 50vw, 100vw"
                  className="aspect-video w-full border-b border-line object-cover"
                />
              )}
              <div className="flex flex-1 flex-col gap-2.5 p-6">
                {typeof workflow.topic === 'object' && workflow.topic && (
                  <p className="eyebrow">{workflow.topic.name}</p>
                )}
                <h3 className="text-xl leading-snug font-bold">{workflow.title}</h3>
                <p className="flex-1 text-muted">{workflow.summary}</p>
                <p className="mt-3 flex items-center justify-between rounded-lg border border-line px-3 py-2 font-mono text-sm font-medium group-hover:bg-panel">
                  {formatPrice(workflow.price)} <span aria-hidden>→</span>
                </p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
