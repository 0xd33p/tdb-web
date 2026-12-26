import type { ReactNode } from 'react'

type Props = {
  id?: string
  labelledBy?: string
  tone?: 'paper' | 'panel'
  className?: string
  children: ReactNode
}

/** Full-width band inside the page frame, closed by a hairline. */
export function Section({ id, labelledBy, tone = 'paper', className = '', children }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-16 border-b border-line px-5 py-14 md:px-11 md:py-20 ${tone === 'panel' ? 'bg-panel' : ''} ${className}`}
    >
      {children}
    </section>
  )
}
