import config from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { AwaitPayment } from '@/features/orders'
import { Section } from '@/shared/components/Section'
import { currentCustomer } from '@/features/auth'
import { paymentConfig, qrImageUrl } from '@/features/orders'
import { formatPrice } from '@/lib/price'

export const metadata: Metadata = { title: 'Đơn hàng', robots: { index: false } }

type Props = { params: Promise<{ code: string }> }

export default async function OrderPage({ params }: Props) {
  const { code } = await params
  const customer = await currentCustomer()
  if (!customer) redirect(`/tai-khoan?next=${encodeURIComponent(`/don-hang/${code}`)}`)

  const payload = await getPayload({ config })
  // Filtering on the customer too means nobody can open another person's order.
  const { docs } = await payload.find({
    collection: 'orders',
    where: { code: { equals: code }, customer: { equals: customer.id } },
    limit: 1,
    depth: 0,
  })
  const order = docs[0]
  if (!order) notFound()
  const payment = await paymentConfig(payload)
  const workflowId = typeof order.workflow === 'object' ? order.workflow?.id : order.workflow
  const workflow = workflowId
    ? await payload.findByID({ collection: 'workflows', id: workflowId, depth: 0, disableErrors: true })
    : null
  const hasFile = Boolean(workflow?.fileKey)

  return (
    <Section className="flex max-w-2xl flex-col items-start gap-5">
      <p className="eyebrow">Đơn {order.code}</p>
      <h1 className="display-2">{order.workflowTitle}</h1>
      <p className="font-mono text-2xl font-medium">{formatPrice(order.amount)}</p>

      {order.status === 'paid' && (
        <>
          <p role="status">Đã nhận thanh toán. Bạn có thể tải tệp bất cứ lúc nào tại trang này.</p>
          {hasFile ? (
            // A plain link: the download route must not be prefetched.
            <a href={`/api/download/${order.code}`} className="btn btn-gold">
              Tải về (.zip)
            </a>
          ) : (
            <p className="text-muted">Tệp đang được chuẩn bị. Chúng tôi sẽ liên hệ qua email.</p>
          )}
          {Boolean(workflow?.guide?.length) && (
            <Link href={`/workflows/${workflow?.slug}/huong-dan`} className="btn btn-line">
              Xem hướng dẫn sử dụng
            </Link>
          )}
        </>
      )}
      {order.status === 'review' && (
        <p role="status">
          Đã nhận chuyển khoản nhưng số tiền chưa khớp. Chúng tôi sẽ kiểm tra và liên hệ qua email.
        </p>
      )}
      {order.status === 'cancelled' && <p role="status">Đơn này đã huỷ.</p>}

      {order.status === 'pending' &&
        (payment ? (
          <>
            <p className="text-muted">
              Quét mã bằng ứng dụng ngân hàng, hoặc chuyển khoản đúng số tiền và nội dung dưới đây.
              Trang tự cập nhật khi tiền về.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- generated per order by SePay */}
            <img
              src={qrImageUrl(payment, order.amount, order.code)}
              alt={`Mã VietQR cho đơn ${order.code}`}
              width={300}
              height={300}
              referrerPolicy="no-referrer"
              className="rounded-xl border border-line bg-white"
            />
            <dl className="grid w-full grid-cols-[auto_1fr] gap-x-6 gap-y-2">
              {[
                ['Ngân hàng', payment.bankCode],
                ['Số tài khoản', payment.accountNumber],
                ['Chủ tài khoản', payment.accountName],
                ['Số tiền', formatPrice(order.amount)],
                ['Nội dung', order.code],
              ].map(([label, value]) =>
                value ? (
                  <div key={label} className="contents">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-mono font-medium select-all">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
            <AwaitPayment />
          </>
        ) : (
          <p>Thanh toán đang tạm đóng.</p>
        ))}

      <Link href="/tai-khoan" className="btn btn-line">
        Đơn của tôi
      </Link>
    </Section>
  )
}
