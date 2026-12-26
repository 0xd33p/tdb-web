import config from '@payload-config'
import type { Metadata } from 'next'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import { redirect } from 'next/navigation'
import Script from 'next/script'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'

import { Footer, Header } from '@/components/site/Chrome'
import { googleClient } from '@/lib/auth/config'
import { currentCustomer } from '@/lib/auth/session'
import { isInstalled } from '@/lib/setup/installed'
import { getSite, photo } from '@/lib/site'

import './styles.css'

const body = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
})
const label = JetBrains_Mono({ subsets: ['latin', 'vietnamese'], variable: '--font-label' })

// Depends on the database, so it cannot be prerendered at build time.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  const name = site.siteName || 'thedeepbuild'
  const base = process.env.SERVER_URL || site.siteUrl
  const image = photo(site.heroPhoto) ?? photo(site.avatar)

  return {
    metadataBase: base ? new URL(base) : undefined,
    title: { default: name, template: `%s | ${name}` },
    description:
      site.description || 'Workflow AI để làm video, từ người đang dùng chúng mỗi ngày.',
    openGraph: { siteName: name, locale: 'vi_VN', type: 'website', images: image?.src },
    icons: { icon: '/brand/logo-square-light.svg' },
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  if (!(await isInstalled())) redirect('/setup')
  const site = await getSite()
  const siteName = site.siteName || 'thedeepbuild'
  // The sign-in link stays hidden until Google is configured in /admin.
  const account = (await currentCustomer())
    ? 'Tài khoản'
    : (await googleClient(await getPayload({ config })))
      ? 'Đăng nhập'
      : null

  return (
    <html lang="vi" className={`${body.variable} ${label.variable}`}>
      <body className="site bg-backdrop font-sans text-ink antialiased">
        <div className="mx-auto flex min-h-screen max-w-[88rem] flex-col border-line bg-paper min-[88rem]:border-x">
          <Header siteName={siteName} account={account} />
          <main className="flex-1">{children}</main>
          <Footer siteName={siteName} social={site} />
        </div>
        {/* Umami: cookie-free analytics, loaded only once both values are set in /admin. */}
        {site.umamiScriptUrl?.startsWith('https://') && site.umamiWebsiteId && (
          <Script src={site.umamiScriptUrl} data-website-id={site.umamiWebsiteId} />
        )}
      </body>
    </html>
  )
}
