import type { CollectionConfig } from 'payload'

/** Ảnh công khai của trang. File bán KHÔNG lưu ở đây (xem DIN-33). */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  fields: [{ name: 'alt', type: 'text', required: true }],
  upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
}
