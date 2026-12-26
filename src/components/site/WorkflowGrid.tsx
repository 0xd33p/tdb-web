import Image from 'next/image'
import Link from 'next/link'

import { formatPrice } from '@/lib/price'
import { photo } from '@/lib/site'
import type { Workflow } from '@/payload-types'

export function WorkflowGrid({ workflows }: { workflows: Workflow[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {workflows.map((workflow) => {
        const cover = photo(workflow.cover)
        return (
          <li key={workflow.id}>
            <Link
              href={`/workflows/${workflow.slug}`}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 hover:border-neutral-900 home-dark:border-white/10 home-dark:bg-white/[0.03] home-dark:hover:border-white/50"
            >
              {cover && (
                <Image
                  {...cover}
                  alt={cover.alt}
                  sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col gap-2 p-5">
                {typeof workflow.topic === 'object' && workflow.topic && (
                  <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
                    {workflow.topic.name}
                  </p>
                )}
                <h3 className="text-lg font-bold">{workflow.title}</h3>
                <p className="flex-1 text-neutral-600 home-dark:text-neutral-400">{workflow.summary}</p>
                <p className="font-medium">{formatPrice(workflow.price)}</p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
