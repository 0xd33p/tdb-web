'use client'

import { useState } from 'react'

export function CopyBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <div className="flex flex-col items-end gap-2 rounded-xl border border-line bg-panel p-3">
      <pre className="w-full overflow-x-auto font-mono text-sm leading-relaxed whitespace-pre-wrap">
        <code>{text}</code>
      </pre>
      <button
        type="button"
        className="btn btn-line cursor-pointer"
        onClick={async () => {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        {copied ? 'Đã sao chép' : 'Sao chép'}
      </button>
    </div>
  )
}
