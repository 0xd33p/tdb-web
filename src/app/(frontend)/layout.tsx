import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { Footer, Header } from '@/components/site/Chrome'
import { isInstalled } from '@/lib/setup/installed'
import { getSite, photo } from '@/lib/site'

import './styles.css'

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

  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-white text-neutral-900 antialiased">
        <Header siteName={siteName} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-20">{children}</main>
        <Footer siteName={siteName} social={site} />
        {/* Umami: cookie-free analytics, loaded only once both values are set in /admin. */}
        {site.umamiScriptUrl?.startsWith('https://') && site.umamiWebsiteId && (
          <Script src={site.umamiScriptUrl} data-website-id={site.umamiWebsiteId} />
        )}
      </body>
    </html>
  )
}
