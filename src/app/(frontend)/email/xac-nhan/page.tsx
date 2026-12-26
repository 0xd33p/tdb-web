import config from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { Section } from '@/shared/components/Section'

import { confirmAction } from '../actions'

export const metadata: Metadata = { title: 'Xác nhận đăng ký', robots: { index: false } }

type Props = { searchParams: Promise<{ t?: string; kq?: string }> }

export default async function ConfirmPage({ searchParams }: Props) {
  const { t, kq } = await searchParams
  const gift = await (await getPayload({ config })).findGlobal({ slug: 'marketing' })

  return (
    <Section className="flex max-w-xl flex-col items-start gap-5">
      <h1 className="display-2">Xác nhận đăng ký</h1>
      {kq === 'ok' ? (
        <p role="status">
          Đã xác nhận. {gift.giftUrl ? 'Quà đã được gửi vào email của bạn.' : 'Cảm ơn bạn!'}
        </p>
      ) : kq || !t ? (
        <p role="alert">Liên kết không hợp lệ hoặc đã hết hạn. Hãy đăng ký lại.</p>
      ) : (
        <form action={confirmAction.bind(null, t)}>
          <button type="submit" className="btn btn-gold cursor-pointer">
            Xác nhận nhận tin
          </button>
        </form>
      )}
    </Section>
  )
}
