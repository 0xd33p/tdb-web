import type { Metadata } from 'next'

import { PolicyPage } from '@/shared/components/PolicyPage'
import { policies } from '@/shared/policies'

const { title, description, path } = policies.privacy

export const metadata: Metadata = { title, description, alternates: { canonical: path } }

export default function Page() {
  return <PolicyPage name="privacy" />
}
