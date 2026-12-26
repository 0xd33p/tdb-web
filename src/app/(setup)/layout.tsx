import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '../(frontend)/styles.css'

export const metadata: Metadata = {
  title: 'Cài đặt | thedeepbuild',
  robots: { index: false, follow: false },
  icons: { icon: '/brand/logo-square-light.svg' },
}

export default function SetupLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">{children}</body>
    </html>
  )
}
