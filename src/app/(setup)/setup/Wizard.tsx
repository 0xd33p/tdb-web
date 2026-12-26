'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, useTransition, type ComponentProps, type FormEvent } from 'react'

import type { Check } from '@/lib/setup/checks'

import { completeSetup, testEmail, testStorage, verifyToken, type Result } from './actions'

const STEPS = [
  'Mã cài đặt',
  'Kiểm tra hệ thống',
  'Tài khoản admin',
  'Thông tin trang',
  'Email',
  'Lưu trữ R2',
  'Nhận tiền',
  'Đăng nhập Google',
  'SEO và đo lường',
  'Xem lại',
]

const inputClass =
  'mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-neutral-900'
const primary = 'rounded-md bg-neutral-900 px-4 py-2 text-white disabled:opacity-50'
const secondary = 'rounded-md border border-neutral-300 px-4 py-2 disabled:opacity-50'

function Field({ label, ...props }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className={inputClass} autoComplete="off" {...props} />
    </label>
  )
}

export function Wizard() {
  const form = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState(0)
  const [checks, setChecks] = useState<Check[]>([])
  const [notice, setNotice] = useState<Result | null>(null)
  const [summary, setSummary] = useState<[string, string][]>([])
  const [done, setDone] = useState(false)
  const [pending, startTransition] = useTransition()

  const data = () => new FormData(form.current!)
  const go = (next: number) => {
    setNotice(null)
    if (next === STEPS.length - 1) {
      const d = data()
      const has = (name: string) => (d.get(name) ? 'Đã điền' : 'Bỏ qua')
      setSummary([
        ['Admin', String(d.get('adminEmail'))],
        ['Trang', `${d.get('siteName')} (${d.get('siteUrl')})`],
        ['Email', has('resendApiKey')],
        ['Lưu trữ R2', has('r2Bucket')],
        ['Nhận tiền', has('bankAccountNumber')],
        ['Đăng nhập Google', has('googleClientId')],
        ['Umami', has('umamiWebsiteId')],
      ])
    }
    setStep(next)
  }

  const run = (action: (d: FormData) => Promise<Result>) =>
    startTransition(async () => setNotice(await action(data())))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Validate only the visible step; the server validates everything again on submit.
    const inputs = form.current!.querySelectorAll<HTMLInputElement>(`[data-step="${step}"] input`)
    if ([...inputs].some((input) => !input.reportValidity())) return

    if (step === 0) {
      startTransition(async () => {
        const result = await verifyToken(data())
        if (!result.ok) return setNotice(result)
        setChecks(result.checks ?? [])
        go(1)
      })
    } else if (step === STEPS.length - 1) {
      startTransition(async () => {
        const result = await completeSetup(data())
        if (result.ok) setDone(true)
        else setNotice(result)
      })
    } else {
      go(step + 1)
    }
  }

  if (done) {
    return (
      <main className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Cài đặt xong</h1>
        <p className="mt-2 text-neutral-600">/setup đã được khoá.</p>
        <Link className={`mt-6 inline-block ${primary}`} href="/admin">
          Vào trang quản trị
        </Link>
      </main>
    )
  }

  const panel = (index: number) => ({
    'data-step': index,
    hidden: step !== index,
    className: 'space-y-4',
  })

  return (
    <main className="mx-auto max-w-md px-6 py-10">
      <Image src="/brand/logo-dark.svg" alt="thedeepbuild" width={40} height={40} />
      <p className="mt-6 text-sm text-neutral-500">
        Bước {step + 1}/{STEPS.length}
      </p>
      <h1 className="mb-6 text-2xl font-bold">{STEPS[step]}</h1>

      <form ref={form} onSubmit={submit} noValidate>
        <div {...panel(0)}>
          <Field label="SETUP_TOKEN" name="token" type="password" required />
          <p className="text-sm text-neutral-500">Giá trị đã đặt trong biến môi trường của server.</p>
        </div>

        <div {...panel(1)}>
          <ul className="space-y-2">
            {checks.map((c) => (
              <li key={c.label}>
                {c.ok ? '✅' : '❌'} {c.label}
                {c.detail && <span className="block text-sm text-red-700">{c.detail}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div {...panel(2)}>
          <Field label="Email" name="adminEmail" type="email" required />
          <Field label="Mật khẩu (≥ 12 ký tự)" name="adminPassword" type="password" minLength={12} required />
          <Field label="Nhập lại mật khẩu" name="adminPasswordConfirm" type="password" minLength={12} required />
        </div>

        <div {...panel(3)}>
          <Field label="Tên trang" name="siteName" defaultValue="thedeepbuild" required />
          <Field label="Địa chỉ trang" name="siteUrl" type="url" placeholder="https://thedeepbuild.com" required />
          <Field label="Ảnh đại diện (tối đa 5 MB)" name="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
          <Field label="YouTube" name="youtube" type="url" />
          <Field label="TikTok" name="tiktok" type="url" />
          <Field label="Facebook" name="facebook" type="url" />
        </div>

        <div {...panel(4)}>
          <p className="text-sm text-neutral-500">Để trống để cấu hình sau trong /admin.</p>
          <Field label="Resend API key" name="resendApiKey" type="password" />
          <Field label="Email người gửi" name="emailFrom" type="email" placeholder="hello@thedeepbuild.com" />
          <Field label="Tên người gửi" name="emailFromName" />
          <button type="button" className={secondary} disabled={pending} onClick={() => run(testEmail)}>
            Gửi email thử
          </button>
        </div>

        <div {...panel(5)}>
          <p className="text-sm text-neutral-500">Để trống để cấu hình sau. Dùng bucket riêng cho production.</p>
          <Field label="Account ID" name="r2AccountId" />
          <Field label="Bucket" name="r2Bucket" />
          <Field label="Access Key ID" name="r2AccessKeyId" type="password" />
          <Field label="Secret Access Key" name="r2SecretAccessKey" type="password" />
          <button type="button" className={secondary} disabled={pending} onClick={() => run(testStorage)}>
            Tải thử
          </button>
        </div>

        <div {...panel(6)}>
          <p className="text-sm text-neutral-500">Bỏ qua được.</p>
          <Field label="Ngân hàng" name="bankCode" placeholder="VCB, MB, ACB..." />
          <Field label="Số tài khoản" name="bankAccountNumber" inputMode="numeric" />
          <Field label="Chủ tài khoản" name="bankAccountName" />
          <Field label="Khoá webhook SePay" name="sepayWebhookSecret" type="password" />
        </div>

        <div {...panel(7)}>
          <p className="text-sm text-neutral-500">Để trống để cấu hình sau. Dùng Client ID riêng cho production.</p>
          <Field label="Client ID" name="googleClientId" />
          <Field label="Client Secret" name="googleClientSecret" type="password" />
        </div>

        <div {...panel(8)}>
          <Field label="Mô tả trang (SEO)" name="description" maxLength={160} />
          <Field label="Umami: URL script" name="umamiScriptUrl" type="url" />
          <Field label="Umami: Website ID" name="umamiWebsiteId" />
        </div>

        <div {...panel(9)}>
          <dl className="divide-y divide-neutral-200">
            {summary.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2">
                <dt className="text-neutral-500">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {notice && (
          <p role="status" className={`mt-4 text-sm ${notice.ok ? 'text-green-700' : 'text-red-700'}`}>
            {notice.message}
          </p>
        )}

        <div className="mt-8 flex justify-between">
          <button type="button" className={secondary} hidden={step === 0} disabled={pending} onClick={() => go(step - 1)}>
            Quay lại
          </button>
          <button type="submit" className={`ml-auto ${primary}`} disabled={pending || (step === 1 && checks.some((c) => !c.ok))}>
            {pending ? 'Đang xử lý...' : step === STEPS.length - 1 ? 'Hoàn tất' : 'Tiếp tục'}
          </button>
        </div>
      </form>
    </main>
  )
}
