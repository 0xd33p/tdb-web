/** Returns the video id of a YouTube watch, short, embed or youtu.be link, else null. */
export function youtubeId(input: string): string | null {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

  const host = url.hostname.replace(/^(www|m)\./, '')
  const [first, second] = url.pathname.split('/').filter(Boolean)
  let id: string | null | undefined = null
  if (host === 'youtu.be') id = first
  else if (host === 'youtube.com') {
    if (first === 'watch') id = url.searchParams.get('v')
    else if (first === 'shorts' || first === 'embed') id = second
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

export const isShort = (input: string) => input.includes('/shorts/')
