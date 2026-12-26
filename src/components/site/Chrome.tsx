import Image from 'next/image'
import Link from 'next/link'

type Social = { youtube?: string | null; tiktok?: string | null; facebook?: string | null }

export function Header({ siteName }: { siteName: string }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5">
      <Link href="/" className="flex items-center gap-2 font-bold">
        <Image src="/brand/logo-dark.svg" alt="" width={28} height={28} className="home-dark:hidden" />
        <Image
          src="/brand/logo-light.svg"
          alt=""
          width={28}
          height={28}
          className="hidden home-dark:block"
        />
        {siteName}
      </Link>
      <nav className="flex gap-5 text-sm">
        <Link href="/workflows" className="hover:underline">
          Workflows
        </Link>
        <Link href="/blog" className="hover:underline">
          Blog
        </Link>
        <Link href="/gioi-thieu" className="hover:underline">
          Giới thiệu
        </Link>
      </nav>
    </header>
  )
}

export function Footer({ siteName, social }: { siteName: string; social: Social }) {
  const links = [
    ['YouTube', social.youtube],
    ['TikTok', social.tiktok],
    ['Facebook', social.facebook],
  ].filter((link): link is [string, string] => /^https?:\/\//.test(link[1] ?? ''))

  return (
    <footer className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-3 border-t border-neutral-200 px-6 py-8 text-sm text-neutral-600 home-dark:border-white/10 home-dark:text-neutral-400">
      <p>© {new Date().getFullYear()} {siteName}</p>
      <ul className="flex gap-4">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} rel="me noopener" target="_blank" className="hover:underline">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
