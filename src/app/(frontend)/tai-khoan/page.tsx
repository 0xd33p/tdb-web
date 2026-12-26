import config from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { Section } from '@/components/site/Section'
import { googleClient } from '@/lib/auth/config'
import { currentCustomer } from '@/lib/auth/session'
import { safeNext } from '@/lib/auth/urls'
import { formatPrice } from '@/lib/price'
import { orderStatuses } from '@/collections/Orders'

export const metadata: Metadata = { title: 'Tài khoản', robots: { index: false } }

const errors: Record<string, string> = {
  'cau-hinh': 'Đăng nhập Google chưa được cấu hình.',
  huy: 'Bạn đã huỷ đăng nhập.',
  'het-han': 'Phiên đăng nhập đã hết hạn. Hãy thử lại.',
  'bi-chan': 'Tài khoản này đã bị khoá.',
  'that-bai': 'Không đăng nhập được. Hãy thử lại.',
}

type Props = { searchParams: Promise<{ loi?: string; next?: string }> }

export default async function AccountPage({ searchParams }: Props) {
  const { loi, next } = await searchParams
  const customer = await currentCustomer()
  const configured = Boolean(await googleClient(await getPayload({ config })))

  return (
    <Section className="flex max-w-xl flex-col items-start gap-5">
      <h1 className="display-2">{customer ? 'Tài khoản' : 'Đăng nhập'}</h1>
      {loi && Object.hasOwn(errors, loi) && (
        <p role="alert" className="rounded-lg border border-edge bg-panel px-4 py-3">
          {errors[loi]}
        </p>
      )}
      {customer ? (
        <>
          <p className="text-muted">
            {customer.name && <span className="block text-ink">{customer.name}</span>}
            {customer.email}
          </p>
          <Orders customerId={customer.id} />
          <form action="/api/auth/logout" method="post">
            <button type="submit" className="btn btn-line">
              Đăng xuất
            </button>
          </form>
        </>
      ) : configured ? (
        <>
          <p className="text-muted">
            Dùng tài khoản Google của bạn. Chúng tôi chỉ nhận tên và email.
          </p>
          {/* A plain link: the API route must not be prefetched. */}
          <a
            href={`/api/auth/google?next=${encodeURIComponent(safeNext(next))}`}
            className="btn btn-gold"
          >
            Đăng nhập với Google
          </a>
          <p className="text-sm text-muted">
            Đăng nhập nghĩa là bạn đồng ý với{' '}
            <Link href="/dieu-khoan" className="underline">
              điều khoản sử dụng
            </Link>{' '}
            và{' '}
            <Link href="/chinh-sach-bao-mat" className="underline">
              chính sách bảo mật
            </Link>
            .
          </p>
        </>
      ) : (
        <p className="text-muted">Đăng nhập sẽ mở cùng lúc với việc bán workflow.</p>
      )}
    </Section>
  )
}

async function Orders({ customerId }: { customerId: number }) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'orders',
    where: { customer: { equals: customerId } },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
  })
  if (!docs.length) return <p className="text-muted">Bạn chưa có đơn hàng nào.</p>

  return (
    <ul className="w-full divide-y divide-line border-y border-line">
      {docs.map((order) => (
        <li key={order.id}>
          <Link href={`/don-hang/${order.code}`} className="flex flex-wrap gap-x-4 py-3">
            <span className="font-medium">{order.workflowTitle}</span>
            <span className="text-muted">{formatPrice(order.amount)}</span>
            <span className="ml-auto text-muted">
              {orderStatuses.find((s) => s.value === order.status)?.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
