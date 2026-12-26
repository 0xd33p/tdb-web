import { fileURLToPath } from 'url'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: { alias: { '@payload-config': path('./src/payload.config.ts'), '@': path('./src') } },
  test: { environment: 'node', include: ['tests/int/**/*.int.spec.ts'], testTimeout: 30_000 },
})
