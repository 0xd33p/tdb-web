import { isShort, youtubeId } from '@/lib/youtube'

type Video = { id?: string | null; title: string; url: string }

export const hasVideos = (videos?: Video[] | null) =>
  Boolean(videos?.some((video) => youtubeId(video.url)))

export function Videos({ videos }: { videos?: Video[] | null }) {
  return (
    <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {(videos ?? []).map((video) => {
        const id = youtubeId(video.url)
        if (!id) return null
        return (
          <li key={video.id ?? id} className="flex flex-col gap-2">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}`}
              title={video.title}
              loading="lazy"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
              className={`w-full rounded-xl bg-neutral-100 home-dark:bg-white/5 ${isShort(video.url) ? 'aspect-9/16' : 'aspect-video'}`}
            />
            <p className="font-medium">{video.title}</p>
          </li>
        )
      })}
    </ul>
  )
}
