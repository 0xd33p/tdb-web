import { notFound } from 'next/navigation'

import { isInstalled } from '@/features/setup'

import { Wizard } from './Wizard'

export const dynamic = 'force-dynamic'

export default async function SetupPage() {
  if (await isInstalled()) notFound()
  return <Wizard />
}
