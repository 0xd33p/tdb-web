import { describe, expect, it } from 'vitest'

import { safeFileName } from '../../src/features/files/r2'

describe('safeFileName', () => {
  it('keeps names usable in keys and headers', () => {
    expect(safeFileName('Video 2D Đỉnh.zip')).toBe('Video-2D-Dinh.zip')
    expect(safeFileName('../../etc/"passwd"\r\n')).toBe('etc-passwd.zip')
    expect(safeFileName('')).toBe('workflow.zip')
  })
})
