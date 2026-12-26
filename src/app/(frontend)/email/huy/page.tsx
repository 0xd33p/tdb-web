import type { Metadata } from 'next'

import { Section } from '@/shared/components/Section'

import { unsubscribeAction } from '../actions'

export const metadata: Metadata = { title: 'Huỷ nhận thư', robots: { index: false } }

type Props = { searchParams: Promise<{ t?: string; kq?: string }> }

export default async function UnsubscribePage({ searchParams }: Props) {
  const { t, kq } = await searchParams

  return (
    <Section className="flex max-w-xl flex-col items-start gap-5">
      <h1 className="display-2">Huỷ nhận thư</h1>
      {kq === 'ok' ? (
        <p role="status">Đã huỷ. Bạn sẽ không nhận thêm thư quảng bá.</p>
      ) : kq || !t ? (
        <p role="alert">Liên kết không hợp lệ.</p>
      ) : (
        <form action={unsubscribeAction.bind(null, t)}>
          <button type="submit" className="btn btn-line cursor-pointer">
            Huỷ nhận thư
          </button>
        </form>
      )}
    </Section>
  )
}
