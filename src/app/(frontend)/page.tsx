import Image from 'next/image'

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 px-6">
      <Image src="/brand/logo-dark.svg" alt="Logo thedeepbuild" width={72} height={72} priority />
      <h1 className="text-4xl font-bold tracking-tight">thedeepbuild</h1>
      <p className="text-lg text-neutral-600">Workflow AI để làm video. Sắp ra mắt.</p>
    </main>
  )
}
