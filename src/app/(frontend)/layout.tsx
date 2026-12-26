import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { isInstalled } from '@/lib/setup/installed'

import './styles.css'

// Depends on the database, so it cannot be prerendered at build time.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'thedeepbuild',
  description: 'Workflow AI để làm video, từ người đang dùng chúng mỗi ngày.',
  icons: { icon: '/brand/logo-square-light.svg' },
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  if (!(await isInstalled())) redirect('/setup')

  return (
    <html lang="vi">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">{children}</body>
    </html>
  )
}
