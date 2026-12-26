import type { GlobalConfig } from 'payload'

import { secret } from './fields'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const Integrations: GlobalConfig = {
  slug: 'integrations',
  label: 'Kết nối dịch vụ',
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'Email (Resend)',
      fields: [
        secret('resendApiKey', 'API key'),
        { name: 'emailFrom', label: 'Email người gửi', type: 'text' },
        { name: 'emailFromName', label: 'Tên người gửi', type: 'text' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Cloudflare R2',
      fields: [
        { name: 'r2AccountId', label: 'Account ID', type: 'text' },
        { name: 'r2Bucket', label: 'Bucket', type: 'text' },
        secret('r2AccessKeyId', 'Access Key ID'),
        secret('r2SecretAccessKey', 'Secret Access Key'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Nhận tiền (SePay)',
      fields: [
        {
          name: 'salesOpen',
          label: 'Mở bán (hiện nút Mua)',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Webhook SePay: <địa chỉ web>/api/webhooks/sepay, xác thực HMAC-SHA256.',
          },
        },
        { name: 'bankCode', label: 'Ngân hàng', type: 'text' },
        { name: 'bankAccountNumber', label: 'Số tài khoản', type: 'text' },
        { name: 'bankAccountName', label: 'Chủ tài khoản', type: 'text' },
        secret('sepayWebhookSecret', 'Khoá webhook SePay'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Đăng nhập Google',
      fields: [
        {
          name: 'googleClientId',
          label: 'Client ID',
          type: 'text',
          admin: {
            description:
              'Trong Google Cloud, thêm Redirect URI: <địa chỉ web>/api/auth/callback/google',
          },
        },
        secret('googleClientSecret', 'Client Secret'),
      ],
    },
  ],
}
