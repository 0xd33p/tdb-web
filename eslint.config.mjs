import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

// Dependencies point one way: app -> features -> shared -> lib (see CLAUDE.md).
const deepFeature = {
  regex: '^(@/|(\\.\\./)+)features/[^/]+/.+',
  message: "Import a feature through its entry: '@/features/<name>'.",
}
const above = (...layers) => ({
  regex: `^(@/|(\\.\\./)+)(${layers.join('|')})(/|$)`,
  message: `This layer must not import from: ${layers.join(', ')}.`,
})
const boundaries = (files, ...patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [deepFeature, ...patterns] }] },
})

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  boundaries(['src/**/*.{ts,tsx}']),
  boundaries(['src/features/**'], above('app')),
  boundaries(['src/shared/**'], above('app', 'features')),
  boundaries(['src/lib/**'], above('app', 'features', 'shared')),
  {
    ignores: [
      '.next/',
      'src/payload-types.ts',
      'src/migrations/',
      'src/app/(payload)/admin/importMap.js',
    ],
  },
]

export default eslintConfig
