import { commitTransaction, initTransaction, killTransaction, type Payload, type PayloadRequest, createLocalReq } from 'payload'

import { isInstalled } from './installed'
import type { SetupInput } from './input'

export type Avatar = { data: Buffer; name: string; mimetype: string; size: number }

let running = false

/** Creates the admin and saves settings in one transaction: all or nothing. */
export async function install(payload: Payload, input: SetupInput, avatar?: Avatar): Promise<void> {
  if (running) throw new Error('Đang cài đặt, chờ một chút.')
  running = true
  let req: PayloadRequest | undefined
  try {
    if (await isInstalled(payload)) throw new Error('Trang đã được cài đặt.')
    req = await createLocalReq({ context: { fromSetup: true } }, payload)
    await initTransaction(req)

    // Never overwrite an admin left over from an unfinished install (e.g. created by hand).
    const { totalDocs } = await payload.count({ collection: 'admins', req })
    if (totalDocs > 0) throw new Error('CSDL đã có admin. Dùng CSDL trống để cài mới.')

    await payload.create({
      collection: 'admins',
      data: { email: input.adminEmail, password: input.adminPassword },
      req,
    })
    const media = avatar
      ? await payload.create({ collection: 'media', data: { alt: input.siteName }, file: avatar, req })
      : null

    await payload.updateGlobal({
      slug: 'integrations',
      data: {
        resendApiKey: input.resendApiKey,
        emailFrom: input.emailFrom,
        emailFromName: input.emailFromName,
        r2AccountId: input.r2AccountId,
        r2Bucket: input.r2Bucket,
        r2AccessKeyId: input.r2AccessKeyId,
        r2SecretAccessKey: input.r2SecretAccessKey,
        bankCode: input.bankCode,
        bankAccountNumber: input.bankAccountNumber,
        bankAccountName: input.bankAccountName,
        sepayWebhookSecret: input.sepayWebhookSecret,
        googleClientId: input.googleClientId,
        googleClientSecret: input.googleClientSecret,
      },
      req,
    })
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        siteName: input.siteName,
        siteUrl: input.siteUrl.replace(/\/+$/, ''),
        description: input.description,
        avatar: media?.id,
        youtube: input.youtube,
        tiktok: input.tiktok,
        facebook: input.facebook,
        umamiScriptUrl: input.umamiScriptUrl,
        umamiWebsiteId: input.umamiWebsiteId,
        setupCompletedAt: new Date().toISOString(),
      },
      req,
    })
    await commitTransaction(req)
  } catch (error) {
    if (req) await killTransaction(req)
    throw error
  } finally {
    running = false
  }
}
