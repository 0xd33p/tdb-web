import type { CollectionConfig } from 'payload'

/** Public site images. Paid files are NOT stored here (see DIN-33). */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  fields: [{ name: 'alt', type: 'text', required: true }],
  upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
}
