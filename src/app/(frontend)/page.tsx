import Image from 'next/image'
import Link from 'next/link'

import { SubscribeForm } from '@/components/site/SubscribeForm'
import { getSite, photo } from '@/lib/site'
import { isShort, youtubeId } from '@/lib/youtube'

export default async function HomePage() {
  const site = await getSite()
  const hero = photo(site.heroPhoto)
  const videos = (site.demoVideos ?? []).flatMap((video) => {
    const id = youtubeId(video.url)
    return id ? [{ ...video, videoId: id, short: isShort(video.url) }] : []
  })

  return (
    <div className="flex flex-col gap-20">
      <section className={`grid items-center gap-10 pt-8 ${hero ? 'md:grid-cols-2' : ''}`}>
        <div className="flex max-w-xl flex-col items-start gap-5">
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            {site.headline || 'Workflow AI để làm video'}
          </h1>
          <p className="text-lg text-neutral-600">
            {site.intro || site.description || 'Từ người đang dùng chúng mỗi ngày.'}
          </p>
          <Link
            href="#dang-ky"
            className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white"
          >
            Nhận thông báo khi mở bán
          </Link>
        </div>
        {hero && (
          <Image
            {...hero}
            alt={hero.alt}
            priority
            sizes="(min-width: 768px) 480px, 100vw"
            className="aspect-4/5 w-full rounded-2xl object-cover"
          />
        )}
      </section>

      {videos.length > 0 && (
        <section aria-labelledby="demo" className="flex flex-col gap-6">
          <h2 id="demo" className="text-2xl font-bold">
            Video làm bằng workflow
          </h2>
          <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <li key={video.id ?? video.videoId} className="flex flex-col gap-2">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.videoId}`}
                  title={video.title}
                  loading="lazy"
                  allow="encrypted-media; picture-in-picture"
                  allowFullScreen
                  className={`w-full rounded-xl bg-neutral-100 ${video.short ? 'aspect-9/16' : 'aspect-video'}`}
                />
                <p className="font-medium">{video.title}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="dang-ky" className="flex max-w-xl flex-col gap-3">
        <h2 className="text-2xl font-bold">Đăng ký nhận tin</h2>
        <p className="text-neutral-600">
          Để lại email để biết khi workflow mở bán. Muốn huỷ, trả lời bất kỳ thư nào.
        </p>
        <SubscribeForm />
      </section>
    </div>
  )
}
