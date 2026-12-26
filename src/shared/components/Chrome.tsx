import Image from 'next/image'
import Link from 'next/link'

import { photos } from '@/shared/photos'
import { policies } from '@/shared/policies'

import { NavLinks } from './NavLinks'

type Social = { youtube?: string | null; tiktok?: string | null; facebook?: string | null }

export function Header({ siteName, account }: { siteName: string; account: string | null }) {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-5 border-b border-line bg-paper px-5 lg:h-16 lg:flex-nowrap md:px-11">
      <Link href="/" className="flex h-15 items-end gap-2.5 font-bold lg:h-full">
        <Image {...photos.head} alt="" sizes="56px" className="size-14" />
        <span className="self-center">{siteName}</span>
      </Link>
      <nav
        aria-label="Chính"
        className="order-last -mx-3 flex w-full gap-1 pb-2 lg:order-none lg:mx-0 lg:w-auto lg:pb-0"
      >
        <NavLinks />
      </nav>
      <div className="ml-auto flex items-center gap-2">
        {account && (
          <Link href="/tai-khoan" prefetch={false} className="btn btn-line px-3.5 py-1.5 text-sm">
            {account}
          </Link>
        )}
        {/* Phones have room for one button; the sign-up link stays in the footer. */}
        <Link
          href="/#dang-ky"
          className={`btn btn-gold px-3.5 py-1.5 text-sm ${account ? 'max-md:hidden' : ''}`}
        >
          Nhận tin
        </Link>
      </div>
    </header>
  )
}

export function Footer({ siteName, social }: { siteName: string; social: Social }) {
  const socialLinks = [
    ['YouTube', social.youtube],
    ['TikTok', social.tiktok],
    ['Facebook', social.facebook],
  ].filter((link): link is [string, string] => /^https?:\/\//.test(link[1] ?? ''))

  const pages = [
    ['Workflows', '/workflows'],
    ['Khoá học', '/khoa-hoc'],
    ['Blog', '/blog'],
    ['Giới thiệu', '/gioi-thieu'],
    ['Nhận tin', '/#dang-ky'],
  ]

  return (
    <footer className="grid gap-10 px-5 py-12 text-sm sm:grid-cols-[2fr_1fr_1fr] md:px-11">
      <div className="flex flex-col items-start gap-3">
        <picture>
          <source srcSet="/brand/logo-light.svg" media="(prefers-color-scheme: dark)" />
          <img src="/brand/logo-dark.svg" alt="" width={32} height={32} />
        </picture>
        <p className="text-muted">
          © {new Date().getFullYear()} {siteName}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-muted">
          {Object.values(policies).map(({ path, title }) => (
            <li key={path}>
              <Link href={path} className="hover:underline">
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <FooterLinks title="Trang">
        {pages.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </FooterLinks>
      {socialLinks.length > 0 && (
        <FooterLinks title="Kênh">
          {socialLinks.map(([label, href]) => (
            <li key={label}>
              <a href={href} rel="me noopener" target="_blank" className="hover:underline">
                {label}
              </a>
            </li>
          ))}
        </FooterLinks>
      )}
    </footer>
  )
}

function FooterLinks({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="eyebrow">{title}</p>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </div>
  )
}
