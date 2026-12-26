import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media } from '@/payload-types'

/** Public site settings, read once per request. Never pass the whole object to the client. */
export const getSite = cache(async () => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

/** Uploaded image as a same-origin path, which next/image can optimize. */
export function photo(value: number | Media | null | undefined) {
  if (!value || typeof value !== 'object' || !value.url) return null
  return {
    src: new URL(value.url, 'http://local').pathname,
    alt: value.alt,
    width: value.width || 800,
    height: value.height || 800,
  }
}
