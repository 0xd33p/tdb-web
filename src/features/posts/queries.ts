import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { cache } from 'react'

const client = () => getPayload({ config })

/** Published posts only: the local API skips access control, so filter here. */
export async function getPosts(payload?: Payload) {
  const { docs } = await (payload ?? (await client())).find({
    collection: 'posts',
    where: { published: { equals: true } },
    depth: 1,
    pagination: false,
    sort: '-publishedAt',
  })
  return docs
}

export async function findPost(slug: string, payload?: Payload) {
  const { docs } = await (payload ?? (await client())).find({
    collection: 'posts',
    where: { slug: { equals: slug }, published: { equals: true } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
}

export const getPost = cache((slug: string) => findPost(slug))
