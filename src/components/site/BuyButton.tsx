import config from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

import { currentCustomer } from '@/lib/auth/session'
import { buy } from '@/lib/orders/buy'
import { paymentConfig } from '@/lib/orders/config'
import { paidOrder } from '@/lib/orders/create'
import type { Workflow } from '@/payload-types'

export async function BuyButton({ workflow }: { workflow: Workflow }) {
  const payload = await getPayload({ config })
  const customer = await currentCustomer()
  const paid = customer ? await paidOrder(payload, customer.id, workflow.id) : null
  if (paid) {
    return (
      <Link href={`/don-hang/${paid.code}`} className="btn btn-line">
        Bạn đã mua: xem đơn
      </Link>
    )
  }

  if (!(await paymentConfig(payload))?.salesOpen || workflow.price <= 0 || !workflow.fileKey) {
    return (
      <Link href="/#dang-ky" className="btn btn-gold">
        Sắp mở bán: nhận thông báo
      </Link>
    )
  }

  return (
    <form action={buy.bind(null, workflow.slug)}>
      <button type="submit" className="btn btn-gold cursor-pointer">
        {customer ? 'Mua ngay' : 'Đăng nhập để mua'}
      </button>
    </form>
  )
}
