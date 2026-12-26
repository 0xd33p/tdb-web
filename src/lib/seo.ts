/** Public origin of the site, without a trailing slash. */
export const baseUrl = (siteUrl?: string | null) =>
  (process.env.SERVER_URL || siteUrl || '').replace(/\/+$/, '')

/** JSON for a <script> tag: "<" is escaped so content cannot close the tag. */
export const jsonLdString = (data: object) =>
  JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
