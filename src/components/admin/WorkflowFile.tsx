'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState, type ChangeEvent } from 'react'

import { MAX_UPLOAD_BYTES } from '../../lib/files/limits'

/** Uploads the paid .zip to the private bucket. Saved at once, separately from the form. */
export function WorkflowFile() {
  const { id } = useDocumentInfo()
  const current = useFormFields(([fields]) => fields.fileName?.value) as string | undefined
  const size = useFormFields(([fields]) => fields.fileSize?.value) as number | undefined
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    if (file.size > MAX_UPLOAD_BYTES) return setMessage('Tệp lớn hơn 95 MB.')
    setBusy(true)
    setMessage('Đang tải lên...')
    try {
      const res = await fetch(`/api/workflow-file/${id}?name=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: file,
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string; fileName?: string }
      setMessage(res.ok ? `Đã tải lên ${data.fileName}.` : (data.error ?? `Lỗi ${res.status}.`))
    } catch {
      setMessage('Mất kết nối, hãy thử lại.')
    } finally {
      setBusy(false)
      input.value = ''
    }
  }

  return (
    <div className="field-type">
      <p>
        <strong>Tệp bán (.zip)</strong>
      </p>
      {!id ? (
        <p>Bấm Lưu để tạo workflow trước, rồi tải tệp lên.</p>
      ) : (
        <>
          {current && (
            <p>
              Đang dùng: {current}
              {size ? ` (${(size / 1024 / 1024).toFixed(1)} MB)` : ''}
            </p>
          )}
          <input type="file" accept=".zip" onChange={upload} disabled={busy} />
          <p role="status">{message}</p>
        </>
      )}
    </div>
  )
}
