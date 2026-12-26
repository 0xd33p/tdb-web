export const FIELDS = [
  'adminEmail', 'adminPassword', 'adminPasswordConfirm',
  'siteName', 'siteUrl', 'youtube', 'tiktok', 'facebook',
  'resendApiKey', 'emailFrom', 'emailFromName',
  'r2AccountId', 'r2Bucket', 'r2AccessKeyId', 'r2SecretAccessKey',
  'bankCode', 'bankAccountNumber', 'bankAccountName', 'sepayWebhookSecret',
  'googleClientId', 'googleClientSecret',
  'description', 'umamiScriptUrl', 'umamiWebsiteId',
] as const

export type SetupInput = Record<(typeof FIELDS)[number], string>

export function readInput(form: FormData): SetupInput {
  return Object.fromEntries(
    FIELDS.map((name) => {
      const value = String(form.get(name) ?? '')
      return [name, name.startsWith('adminPassword') ? value : value.trim()]
    }),
  ) as SetupInput
}

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

const isUrl = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/** Returns user-facing error messages; an empty list means valid. */
export function validate(input: SetupInput): string[] {
  const errors: string[] = []
  if (!EMAIL.test(input.adminEmail)) errors.push('Email admin không hợp lệ.')
  if (input.adminPassword.length < 12) errors.push('Mật khẩu cần ít nhất 12 ký tự.')
  if (input.adminPassword !== input.adminPasswordConfirm) errors.push('Mật khẩu nhập lại không khớp.')
  if (!input.siteName) errors.push('Thiếu tên trang.')
  if (!isUrl(input.siteUrl)) errors.push('Địa chỉ trang phải bắt đầu bằng http:// hoặc https://.')
  for (const name of ['youtube', 'tiktok', 'facebook', 'umamiScriptUrl'] as const) {
    if (input[name] && !isUrl(input[name])) errors.push(`${name}: URL không hợp lệ.`)
  }

  const allOrNothing = (label: string, names: (keyof SetupInput)[]) => {
    const filled = names.filter((n) => input[n]).length
    if (filled && filled < names.length) errors.push(`${label}: điền đủ các ô hoặc để trống hết.`)
  }
  allOrNothing('Email', ['resendApiKey', 'emailFrom'])
  allOrNothing('R2', ['r2AccountId', 'r2Bucket', 'r2AccessKeyId', 'r2SecretAccessKey'])
  allOrNothing('Nhận tiền', ['bankCode', 'bankAccountNumber', 'bankAccountName'])
  allOrNothing('Google', ['googleClientId', 'googleClientSecret'])
  if (input.emailFrom && !EMAIL.test(input.emailFrom)) errors.push('Email người gửi không hợp lệ.')
  return errors
}
