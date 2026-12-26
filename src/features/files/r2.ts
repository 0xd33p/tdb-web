import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { Payload } from 'payload'

import { decrypt } from '@/lib/crypto'

export const DOWNLOAD_SECONDS = 300

export type Storage = { client: S3Client; bucket: string }

/** The private bucket set in /admin. R2_ENDPOINT points development at another S3 server. */
export async function storage(payload: Payload): Promise<Storage | null> {
  const s = await payload.findGlobal({ slug: 'integrations', depth: 0 })
  const accountId = s.r2AccountId?.trim()
  const bucket = s.r2Bucket?.trim()
  const accessKeyId = decrypt(s.r2AccessKeyId)
  const secretAccessKey = decrypt(s.r2SecretAccessKey)
  if (!accountId || !bucket || !accessKeyId || !secretAccessKey) return null
  const endpoint = process.env.R2_ENDPOINT || `https://${accountId}.r2.cloudflarestorage.com`
  return {
    bucket,
    client: new S3Client({
      region: 'auto',
      endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
      // R2 does not accept the SDK's default extra checksums.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    }),
  }
}

export async function putFile({ client, bucket }: Storage, key: string, body: Uint8Array) {
  await client.send(
    new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: 'application/zip' }),
  )
}

/** A link that downloads the object under `name` and stops working after a few minutes. */
export function downloadUrl({ client, bucket }: Storage, key: string, name: string) {
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ResponseContentDisposition: `attachment; filename="${safeFileName(name)}"`,
    }),
    { expiresIn: DOWNLOAD_SECONDS },
  )
}

/** ASCII only, so it is safe inside an object key and a header. */
export function safeFileName(name: string): string {
  const base = name
    .replace(/\.zip$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[-.]+|-+$/g, '')
    .slice(0, 80)
  return `${base || 'workflow'}.zip`
}
