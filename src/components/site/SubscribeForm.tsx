'use client'

import { useActionState } from 'react'

import { subscribeAction } from '@/app/(frontend)/actions'

export function SubscribeForm({
  list,
  button = 'Đăng ký',
}: {
  list?: 'course'
  button?: string
}) {
  const [state, action, pending] = useActionState(subscribeAction, null)

  if (state?.ok) return <p role="status">{state.message}</p>

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="email">
        Email của bạn
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="ban@example.com"
        className="min-w-0 flex-1 rounded-[9px] border border-edge bg-paper px-4 py-2.5 placeholder:text-muted"
      />
      {list && <input type="hidden" name="list" value={list} />}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button
        disabled={pending}
        className="btn btn-gold disabled:opacity-60"
      >
        {pending ? 'Đang gửi…' : button}
      </button>
      {state && (
        <p role="alert" className="text-red-700 dark:text-red-400 sm:self-center">
          {state.message}
        </p>
      )}
    </form>
  )
}
