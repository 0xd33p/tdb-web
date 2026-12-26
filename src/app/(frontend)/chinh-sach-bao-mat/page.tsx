import type { Metadata } from 'next'

import { PolicyPage } from '@/components/site/PolicyPage'
import { policies } from '@/lib/policies'

const { title, description, path } = policies.privacy

export const metadata: Metadata = { title, description, alternates: { canonical: path } }

export default function Page() {
  return <PolicyPage name="privacy" />
}
