'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  ['Workflows', '/workflows'],
  ['Khoá học', '/khoa-hoc'],
  ['Blog', '/blog'],
  ['Giới thiệu', '/gioi-thieu'],
]

export function NavLinks() {
  const pathname = usePathname()
  return links.map(([label, href]) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
      className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted hover:text-ink aria-[current]:bg-ink/8 aria-[current]:text-ink"
    >
      {label}
    </Link>
  ))
}
