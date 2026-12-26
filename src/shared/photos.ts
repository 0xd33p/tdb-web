import type { StaticImageData } from 'next/image'

import coffee from '@/assets/owner-coffee.webp'
import head from '@/assets/owner-head.webp'
import laptop from '@/assets/owner-laptop.webp'
import pointing from '@/assets/owner-pointing.webp'
import portrait from '@/assets/owner-portrait.webp'
import presenting from '@/assets/owner-presenting.webp'

const bundled = ({ src, width, height }: StaticImageData, alt: string) => ({
  src,
  width,
  height,
  alt,
})

/** Cut-out photos of the site owner. The home hero and About photos can be replaced in /admin. */
export const photos = {
  hero: bundled(presenting, 'Người làm trang, mặc sơ mi xanh, đưa tay giới thiệu'),
  about: bundled(portrait, 'Chân dung người làm trang, khoanh tay'),
  work: bundled(laptop, 'Người làm trang đang làm việc với laptop'),
  hello: bundled(coffee, 'Người làm trang cầm cốc cà phê, mỉm cười'),
  workflows: bundled(pointing, ''),
  head: bundled(head, ''),
}
