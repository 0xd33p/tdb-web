'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { checkR2, sendViaResend } from '@/lib/services'
import { systemChecks, type Check } from '@/lib/setup/checks'
import { readInput, validate } from '@/lib/setup/input'
import { install, type Avatar } from '@/lib/setup/install'
import { isInstalled } from '@/lib/setup/installed'
import { tokenError } from '@/lib/setup/token'

export type Result = { ok: boolean; message: string }

const message = (error: unknown) => (error instanceof Error ? error.message : String(error))

// Server actions are publicly callable, so each one checks the token and install state itself.
async function guard(form: FormData) {
  const payload = await getPayload({ config })
  if (await isInstalled(payload)) throw new Error('Trang đã được cài đặt.')
  const error = tokenError(String(form.get('token') ?? ''))
  if (error) throw new Error(error)
  return payload
}

export async function verifyToken(form: FormData): Promise<Result & { checks?: Check[] }> {
  try {
    const payload = await guard(form)
    return { ok: true, message: '', checks: await systemChecks(payload) }
  } catch (error) {
    return { ok: false, message: message(error) }
  }
}

export async function testEmail(form: FormData): Promise<Result> {
  try {
    await guard(form)
    const input = readInput(form)
    if (!input.resendApiKey || !input.emailFrom || !input.adminEmail) {
      throw new Error('Cần API key, email người gửi và email admin.')
    }
    await sendViaResend(input.resendApiKey, {
      from: `${input.emailFromName || input.siteName || 'thedeepbuild'} <${input.emailFrom}>`,
      to: input.adminEmail,
      subject: 'Thử email từ Setup Wizard',
      text: 'Email đã cấu hình đúng.',
    })
    return { ok: true, message: `Đã gửi thử tới ${input.adminEmail}.` }
  } catch (error) {
    return { ok: false, message: message(error) }
  }
}

export async function testStorage(form: FormData): Promise<Result> {
  try {
    await guard(form)
    const input = readInput(form)
    await checkR2({
      accountId: input.r2AccountId,
      bucket: input.r2Bucket,
      accessKeyId: input.r2AccessKeyId,
      secretAccessKey: input.r2SecretAccessKey,
    })
    return { ok: true, message: 'Ghi và xoá file thử trong bucket thành công.' }
  } catch (error) {
    return { ok: false, message: message(error) }
  }
}

export async function completeSetup(form: FormData): Promise<Result> {
  try {
    const payload = await guard(form)
    const input = readInput(form)
    const errors = validate(input)
    if (errors.length) return { ok: false, message: errors.join(' ') }

    let avatar: Avatar | undefined
    const file = form.get('avatar')
    if (file instanceof File && file.size > 0) {
      if (file.size > 5 * 1024 * 1024) throw new Error('Ảnh đại diện tối đa 5 MB.')
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
        throw new Error('Ảnh đại diện phải là JPG, PNG, WebP hoặc AVIF.')
      }
      avatar = {
        data: Buffer.from(await file.arrayBuffer()),
        name: file.name,
        mimetype: file.type,
        size: file.size,
      }
    }
    await install(payload, input, avatar)
    return { ok: true, message: 'Cài đặt xong.' }
  } catch (error) {
    return { ok: false, message: message(error) }
  }
}
