import { describe, expect, it } from 'vitest'

import { jsonLdString } from '../../src/lib/seo'

describe('jsonLdString', () => {
  it('cannot close the surrounding script tag', () => {
    const out = jsonLdString({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>')
  })
})
