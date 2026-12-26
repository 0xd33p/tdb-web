'use client'

import { useActionState } from 'react'

import { subscribeAction } from '@/app/(frontend)/actions'

export function SubscribeForm() {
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
        className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-4 py-3 home-dark:border-white/15 home-dark:bg-white/5"
      />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button
        disabled={pending}
        className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-60 home-dark:bg-white home-dark:text-neutral-950"
      >
        {pending ? 'Đang gửi…' : 'Đăng ký'}
      </button>
      {state && (
        <p role="alert" className="text-red-600 sm:self-center">
          {state.message}
        </p>
      )}
    </form>
  )
}
