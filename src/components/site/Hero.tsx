import Image from 'next/image'
import Link from 'next/link'

import bands from '@/assets/hero-bands.webp'

type Props = {
  label: string
  title: string
  text: string
  portrait: { src: string; alt: string; width: number; height: number }
}

export function Hero({ label, title, text, portrait }: Props) {
  return (
    <section className="grid border-b border-line lg:min-h-[45rem] lg:grid-cols-2">
      <div className="flex flex-col items-start justify-center gap-6 px-5 py-14 md:px-11 lg:pr-0">
        <p className="eyebrow">{label}</p>
        <h1 className="display-1">{title}</h1>
        <p className="max-w-lg text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">
          {text}
        </p>
        <div className="flex flex-wrap gap-2.5 pt-2">
          <Link href="#workflows" className="btn btn-gold">
            Xem workflow
          </Link>
          <Link href="#dang-ky" className="btn btn-line">
            Nhận thông báo <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      {/* Made for a cut-out PNG: it stands on the colour bands, aligned to the bottom edge. */}
      <div className="relative h-[26rem] overflow-hidden sm:h-[34rem] lg:h-auto">
        <Image
          src={bands}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 704px, 100vw"
          className="object-cover"
        />
        <Image
          src={portrait.src}
          alt={portrait.alt}
          fill
          priority
          sizes="(min-width: 1024px) 640px, 100vw"
          className="object-contain object-bottom px-4 pt-8 lg:pt-16"
        />
      </div>
    </section>
  )
}
