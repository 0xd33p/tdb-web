import Image from 'next/image'
import Link from 'next/link'

import { photos } from '@/lib/photos'

import { NavLinks } from './NavLinks'

type Social = { youtube?: string | null; tiktok?: string | null; facebook?: string | null }

export function Header({ siteName }: { siteName: string }) {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-5 border-b border-line bg-paper px-5 md:h-16 md:flex-nowrap md:px-11">
      <Link href="/" className="flex h-15 items-end gap-2.5 font-bold md:h-full">
        <Image {...photos.head} alt="" sizes="56px" className="size-14" />
        <span className="self-center">{siteName}</span>
      </Link>
      <nav
        aria-label="Chính"
        className="order-last -mx-3 flex w-full gap-1 pb-2 md:order-none md:mx-0 md:w-auto md:pb-0"
      >
        <NavLinks />
      </nav>
      <Link href="/#dang-ky" className="btn btn-gold ml-auto px-3.5 py-1.5 text-sm">
        Nhận tin
      </Link>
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
