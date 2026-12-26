import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'

const client = () => getPayload({ config })

/** Published workflows only: the local API skips access control, so filter here. */
export async function getWorkflows(
  { featured }: { featured?: boolean } = {},
  payload?: Payload,
) {
  const where: Where = { published: { equals: true } }
  if (featured) where.featured = { equals: true }
  const { docs } = await (payload ?? (await client())).find({
    collection: 'workflows',
    where,
    depth: 1,
    pagination: false,
    sort: ['order', '-createdAt'],
  })
  return docs
}

export async function findWorkflow(slug: string, payload?: Payload) {
  const { docs } = await (payload ?? (await client())).find({
    collection: 'workflows',
    where: { slug: { equals: slug }, published: { equals: true } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
}

export const getWorkflow = cache((slug: string) => findWorkflow(slug))
