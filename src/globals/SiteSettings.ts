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
      label: 'Ảnh chân dung tách nền, PNG (trang chủ)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'heroLabel', label: 'Nhãn nhỏ trên tiêu đề (trang chủ)', type: 'text' },
    { name: 'headline', label: 'Tiêu đề lớn (trang chủ)', type: 'text' },
    { name: 'intro', label: 'Mô tả dưới tiêu đề (trang chủ)', type: 'textarea' },
    { name: 'aboutTitle', label: 'Khối giới thiệu: tiêu đề (trang chủ)', type: 'text' },
    { name: 'aboutText', label: 'Khối giới thiệu: nội dung (trang chủ)', type: 'textarea' },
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
