import type { GlobalConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Thông tin trang',
  access: { read: adminOnly, update: adminOnly },
  fields: [
    { name: 'siteName', label: 'Tên trang', type: 'text' },
    { name: 'siteUrl', label: 'Địa chỉ trang', type: 'text' },
    { name: 'description', label: 'Mô tả mặc định (SEO)', type: 'textarea' },
    { name: 'avatar', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    { name: 'youtube', type: 'text' },
    { name: 'tiktok', type: 'text' },
    { name: 'facebook', type: 'text' },
    { name: 'umamiScriptUrl', label: 'Umami: URL script', type: 'text' },
    { name: 'umamiWebsiteId', label: 'Umami: Website ID', type: 'text' },
    {
      // Có giá trị = đã cài xong, /setup bị khoá. Không sửa được qua /admin hay API.
      name: 'setupCompletedAt',
      type: 'date',
      access: { update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
}
