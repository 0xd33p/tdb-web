import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayload } from 'payload'

import { formatDate } from '@/lib/date'
import { policies } from '@/shared/policies'

import { Section } from './Section'

export async function PolicyPage({ name }: { name: keyof typeof policies }) {
  const policy = policies[name]
  const settings = await (await getPayload({ config })).findGlobal({ slug: 'policies', depth: 0 })
  const custom = settings[name]
  // An emptied editor still stores one blank paragraph.
  const hasCustom = Boolean(
    custom?.root.children.some((node) => 'children' in node && (node.children as []).length),
  )

  return (
    <Section>
      <article className="rich-text max-w-3xl">
        <h1 className="display-2">{policy.title}</h1>
        <p className="text-sm text-muted">
          Cập nhật:{' '}
          {hasCustom && settings.updatedAt ? formatDate(settings.updatedAt) : policy.updated}
        </p>
        {hasCustom && custom ? (
          <RichText data={custom} />
        ) : (
          policy.sections.map((section) => (
            <section key={section.heading} className="[&>*+*]:mt-3">
              <h2>{section.heading}</h2>
              {section.body.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))
        )}
        <h2>Liên hệ</h2>
        {settings.sellerName && <p>Người bán: {settings.sellerName}</p>}
        <p>
          {settings.contactEmail ? (
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          ) : (
            'Email liên hệ đang được cập nhật.'
          )}
        </p>
      </article>
    </Section>
  )
}
