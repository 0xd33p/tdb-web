import { APIError, type CollectionConfig } from 'payload'

import { demoVideos } from '../fields/demoVideos'
import { slugify } from '../lib/slug'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/**
 * Sales pages. Public pages read through the local API and filter on `published`.
 * The paid .zip is NOT stored here (see DIN-33).
 */
export const Workflows: CollectionConfig = {
  slug: 'workflows',
  labels: { singular: 'Workflow', plural: 'Workflows' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'topic', 'price', 'published', 'featured'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  defaultSort: ['order', '-createdAt'],
  hooks: {
    beforeDelete: [
      async ({ id, req }) => {
        const { totalDocs } = await req.payload.count({
          collection: 'orders',
          where: { workflow: { equals: id } },
          req,
        })
        if (totalDocs > 0) {
          throw new APIError('Workflow đã có đơn hàng. Hãy ẩn thay vì xoá.', 400, undefined, true)
        }
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Tên workflow', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Đường dẫn',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar', description: 'Để trống: tự tạo từ tên.' },
      hooks: {
        beforeValidate: [({ value, data }) => slugify(value || data?.title || '') || value],
      },
    },
    { name: 'file', type: 'ui', admin: { components: { Field: '/components/admin/WorkflowFile#WorkflowFile' } } },
    // Written only by the upload route: form saves cannot overwrite them.
    { name: 'fileKey', type: 'text', access: { update: () => false, create: () => false }, admin: { hidden: true } },
    { name: 'fileName', type: 'text', access: { update: () => false, create: () => false }, admin: { hidden: true } },
    { name: 'fileSize', type: 'number', access: { update: () => false, create: () => false }, admin: { hidden: true } },
    {
      name: 'published',
      label: 'Hiển thị công khai',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'Nổi bật (đứng đầu ở trang chủ)',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      label: 'Thứ tự (nhỏ đứng trước)',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'topic',
      label: 'Chủ đề chính',
      type: 'relationship',
      relationTo: 'topics',
      // Enforced here and not as NOT NULL, so rows created before topics survive the migration.
      validate: (value: unknown) => Boolean(value) || 'Chọn chủ đề chính.',
      admin: { description: 'Bắt buộc.' },
    },
    { name: 'summary', label: 'Mô tả ngắn', type: 'textarea', required: true, maxLength: 200 },
    { name: 'price', label: 'Giá (VND)', type: 'number', required: true, min: 0 },
    { name: 'cover', label: 'Ảnh bìa', type: 'upload', relationTo: 'media' },
    demoVideos,
    { name: 'description', label: 'Mô tả chi tiết', type: 'richText' },
    { name: 'input', label: 'Đầu vào (bạn cần đưa vào gì)', type: 'textarea' },
    { name: 'output', label: 'Đầu ra (nhận được gì)', type: 'textarea' },
    { name: 'requirements', label: 'Yêu cầu (phần mềm, tài khoản)', type: 'textarea' },
    { name: 'costPerVideo', label: 'Chi phí mỗi video', type: 'text' },
    { name: 'timePerVideo', label: 'Thời gian mỗi video', type: 'text' },
    {
      name: 'faq',
      label: 'Câu hỏi thường gặp',
      type: 'array',
      labels: { singular: 'Câu hỏi', plural: 'Câu hỏi' },
      fields: [
        { name: 'question', label: 'Câu hỏi', type: 'text', required: true },
        { name: 'answer', label: 'Trả lời', type: 'textarea', required: true },
      ],
    },
  ],
}
