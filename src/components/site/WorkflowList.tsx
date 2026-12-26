import Link from 'next/link'

import { filterByTopic } from '@/lib/topics'
import type { Workflow } from '@/payload-types'

import { WorkflowGrid } from './WorkflowGrid'

type Props = { workflows: Workflow[]; selected?: string; path: string; hash?: string }

/** Workflow cards with topic filter links. Works without JavaScript. */
export function WorkflowList({ workflows, selected, path, hash = '' }: Props) {
  const { topics, active, shown } = filterByTopic(workflows, selected)
  const chips = [
    { slug: undefined, name: 'Tất cả' },
    ...topics.map((topic) => ({ slug: topic.slug, name: topic.name })),
  ]

  return (
    <div className="flex flex-col gap-6">
      {topics.length > 0 && (
        <nav aria-label="Lọc theo chủ đề">
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.slug ?? ''}>
                <Link
                  href={`${path}${chip.slug ? `?chu-de=${chip.slug}` : ''}${hash}`}
                  scroll={false}
                  aria-current={chip.slug === active ? 'true' : undefined}
                  className="block rounded-lg border border-line bg-paper px-3 py-2 text-sm hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-paper"
                >
                  {chip.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <WorkflowGrid workflows={shown} />
    </div>
  )
}
