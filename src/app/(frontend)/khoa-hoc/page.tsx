import config from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { Section } from '@/components/site/Section'
import { SubscribeForm } from '@/components/site/SubscribeForm'

const fallback =
  'Khoá học đang được chuẩn bị. Để lại email, bạn sẽ được báo khi mở đăng ký.'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Khoá học',
  description: fallback,
  alternates: { canonical: '/khoa-hoc' },
}

export default async function CoursePage() {
  const { courseTitle, courseDescription } = await (
    await getPayload({ config })
  ).findGlobal({ slug: 'marketing' })

  return (
    <Section className="flex max-w-2xl flex-col gap-5">
      <p className="eyebrow">Sắp ra mắt</p>
      <h1 className="display-1">{courseTitle || 'Khoá học'}</h1>
      <p className="text-lg leading-relaxed whitespace-pre-line text-muted">
        {courseDescription || fallback}
      </p>
      <SubscribeForm list="course" button="Vào danh sách chờ" />
      <p className="text-sm text-muted">Bạn cần xác nhận qua email. Mỗi thư đều có liên kết huỷ.</p>
    </Section>
  )
}
