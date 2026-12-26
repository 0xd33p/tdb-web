import { describe, expect, it } from 'vitest'

import { youtubeId } from '../../src/lib/youtube'

describe('youtubeId', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
    'https://m.youtube.com/embed/dQw4w9WgXcQ',
  ])('reads %s', (url) => expect(youtubeId(url)).toBe('dQw4w9WgXcQ'))

  it.each(['', 'abc', 'https://example.com/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)'])(
    'rejects "%s"',
    (url) => expect(youtubeId(url)).toBeNull(),
  )
})
