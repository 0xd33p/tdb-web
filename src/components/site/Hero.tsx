import Image from 'next/image'
import Link from 'next/link'

type Props = {
  label: string
  title: string
  text: string
  portrait: { src: string; alt: string; width: number; height: number } | null
}

export function Hero({ label, title, text, portrait }: Props) {
  return (
    <section className="grid items-center gap-10 pt-8 md:grid-cols-[1.15fr_1fr] md:pt-14">
      <div className="flex flex-col items-start gap-6">
        <p className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium tracking-wide text-indigo-300 uppercase">
          {label}
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg text-neutral-400">{text}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="#workflows" className="rounded-lg bg-white px-5 py-3 font-medium text-neutral-950">
            Xem workflow
          </Link>
          <Link href="#dang-ky" className="rounded-lg border border-white/20 px-5 py-3 font-medium">
            Nhận thông báo
          </Link>
        </div>
      </div>

      {/* Made for a cut-out PNG: it stands on the gradient, aligned to the bottom edge. */}
      <div className="relative aspect-4/5 w-full max-w-md justify-self-center overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-700 to-slate-900">
        {portrait ? (
          <Image
            src={portrait.src}
            alt={portrait.alt}
            fill
            priority
            sizes="(min-width: 768px) 448px, 100vw"
            className="object-contain object-bottom"
          />
        ) : (
          <div aria-hidden className="absolute inset-6 rounded-2xl border border-dashed border-white/25" />
        )}
      </div>
    </section>
  )
}
