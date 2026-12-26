import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './styles.css'

export const metadata: Metadata = {
  title: 'thedeepbuild',
  description: 'Workflow AI để làm video, từ người đang dùng chúng mỗi ngày.',
  icons: { icon: '/brand/logo-square-light.svg' },
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">{children}</body>
    </html>
  )
}
