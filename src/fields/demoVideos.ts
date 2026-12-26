import type { ArrayField } from 'payload'

import { youtubeId } from '../lib/youtube'

export const demoVideos: ArrayField = {
  name: 'demoVideos',
  label: 'Video demo (YouTube)',
  type: 'array',
  maxRows: 6,
  labels: { singular: 'Video', plural: 'Video' },
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
    {
      name: 'url',
      label: 'Link YouTube',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        (typeof value === 'string' && youtubeId(value) !== null) ||
        'Dán link video YouTube (watch, youtu.be hoặc shorts).',
    },
  ],
}
