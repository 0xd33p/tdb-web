import type { GlobalConfig } from 'payload'

import { demoVideos } from '../fields/demoVideos'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Thông tin trang',
  access: { read: adminOnly, update: adminOnly },
  fields: [
    { name: 'siteName', label: 'Tên trang', type: 'text' },
    { name: 'siteUrl', label: 'Địa chỉ trang', type: 'text' },
    { name: 'description', label: 'Mô tả mặc định (SEO)', type: 'textarea' },
    {
      name: 'avatar',
      label: 'Ảnh chân dung (trang Giới thiệu)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'heroPhoto',
      label: 'Ảnh đang làm việc (trang chủ)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'headline', label: 'Câu định vị (trang chủ)', type: 'text' },
    { name: 'intro', label: 'Đoạn dẫn (trang chủ)', type: 'textarea' },
    { name: 'bio', label: 'Tiểu sử (trang Giới thiệu)', type: 'richText' },
    demoVideos,
    { name: 'youtube', type: 'text' },
    { name: 'tiktok', type: 'text' },
    { name: 'facebook', type: 'text' },
    { name: 'umamiScriptUrl', label: 'Umami: URL script', type: 'text' },
    { name: 'umamiWebsiteId', label: 'Umami: Website ID', type: 'text' },
    {
      // Set = installed and /setup is locked. Not editable through /admin or the API.
      name: 'setupCompletedAt',
      type: 'date',
      access: { update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
}
