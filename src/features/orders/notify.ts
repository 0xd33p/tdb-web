import type { Payload } from 'payload'

import { publicOrigin } from '@/lib/origin'

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/**
 * Emails the buyer once an order is paid. Links to the order page (sign-in required), never to the
 * file. A failure is logged and leaves `emailedAt` empty; the download does not depend on it.
 */
export async function sendPaidEmail(payload: Payload, orderId: number): Promise<void> {
  try {
    const order = await payload.findByID({ collection: 'orders', id: orderId, depth: 0 })
    if (order.status !== 'paid' || order.emailedAt) return
    const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    const origin = publicOrigin(site.siteUrl || 'http://localhost:3000', site.siteUrl)
    const link = `${origin}/don-hang/${order.code}`
    const lines = [
      `Cảm ơn bạn đã mua "${order.workflowTitle}" (đơn ${order.code}).`,
      'Đăng nhập bằng đúng tài khoản Google đã mua để tải tệp:',
    ]
    const workflowId = typeof order.workflow === 'object' ? order.workflow?.id : order.workflow
    const workflow = workflowId
      ? await payload.findByID({ collection: 'workflows', id: workflowId, depth: 0, disableErrors: true })
      : null
    const links = [link]
    const guide = workflow?.guide?.length ? `${origin}/workflows/${workflow.slug}/huong-dan` : null
    if (guide) links.push(guide)
    const sent = await payload.sendEmail({
      to: order.customerEmail,
      subject: `Đơn ${order.code} đã thanh toán`,
      text: [...lines, link, ...(guide ? ['Hướng dẫn sử dụng:', guide] : [])].join('\n\n'),
      html: [
        ...lines.map((l) => `<p>${escape(l)}</p>`),
        ...links.map(
          (href, i) =>
            `${i ? '<p>Hướng dẫn sử dụng:</p>' : ''}<p><a href="${escape(href)}">${escape(href)}</a></p>`,
        ),
      ].join(''),
    })
    // The adapter returns nothing when email is not configured.
    if (sent === undefined) return
    await payload.update({
      collection: 'orders',
      id: orderId,
      data: { emailedAt: new Date().toISOString() },
    })
  } catch (error) {
    payload.logger.error({ err: error, msg: `Order email failed for order ${orderId}` })
  }
}
