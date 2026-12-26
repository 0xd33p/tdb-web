import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

export async function sendViaResend(
  apiKey: string,
  mail: {
    from: string
    to: string | string[]
    subject: string
    html?: string
    text?: string
    headers?: Record<string, string>
  },
): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null
    throw new Error(`Resend trả lỗi ${res.status}: ${body?.message ?? res.statusText}`)
  }
}

export type R2Config = {
  accountId: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
}

/** Writes then deletes a small object to prove the key can write to the bucket. */
export async function checkR2(cfg: R2Config): Promise<void> {
  if (!/^[a-f0-9]{32}$/i.test(cfg.accountId)) {
    throw new Error('Account ID của R2 phải gồm 32 ký tự hex.')
  }
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  })
  const target = { Bucket: cfg.bucket, Key: `_setup-check-${Date.now()}` }
  try {
    await client.send(new PutObjectCommand({ ...target, Body: 'ok' }))
    await client.send(new DeleteObjectCommand(target))
  } finally {
    client.destroy()
  }
}
