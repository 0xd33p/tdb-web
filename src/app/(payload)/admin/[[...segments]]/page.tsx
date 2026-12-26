/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import type { Metadata } from 'next'

import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { redirect } from 'next/navigation'

import { isInstalled } from '@/lib/setup/installed'

type Args = {
  params: Promise<{
    segments: string[]
  }>
  searchParams: Promise<{
    [key: string]: string | string[]
  }>
}

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })

// Edited from the template: redirect to /setup until installed.
// The real enforcement is the hook on the Admins collection.
const Page = async ({ params, searchParams }: Args) => {
  if (!(await isInstalled())) redirect('/setup')
  return RootPage({ config, params, searchParams, importMap })
}

export default Page
