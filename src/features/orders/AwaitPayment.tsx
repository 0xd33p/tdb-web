'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Re-reads the order every few seconds, for at most 15 minutes. */
export function AwaitPayment() {
  const router = useRouter()
  useEffect(() => {
    const started = Date.now()
    const timer = setInterval(() => {
      if (Date.now() - started > 15 * 60 * 1000) clearInterval(timer)
      else if (!document.hidden) router.refresh()
    }, 5000)
    return () => clearInterval(timer)
  }, [router])
  return null
}
