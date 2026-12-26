/** Runs the email sequence every hour inside the single app process. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { startSequence } = await import('./lib/marketing/schedule')
  startSequence()
}
