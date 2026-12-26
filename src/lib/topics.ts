import type { Topic, Workflow } from '../payload-types'

const topicOf = (workflow: Workflow): Topic | null =>
  typeof workflow.topic === 'object' ? (workflow.topic ?? null) : null

/**
 * Topics that have at least one of these workflows, plus the workflows of the selected one.
 * An unknown or empty selection shows everything.
 */
export function filterByTopic(workflows: Workflow[], selected?: string) {
  const bySlug = new Map<string, Topic>()
  for (const workflow of workflows) {
    const topic = topicOf(workflow)
    if (topic) bySlug.set(topic.slug, topic)
  }
  const topics = [...bySlug.values()].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const active = selected && bySlug.has(selected) ? selected : undefined

  return {
    topics,
    active,
    shown: active ? workflows.filter((w) => topicOf(w)?.slug === active) : workflows,
  }
}
