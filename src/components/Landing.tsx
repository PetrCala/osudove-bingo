import { useState, type FormEvent } from 'react'

type Props = {
  onJoin: (nickname: string) => Promise<void>
}

export default function Landing({ onJoin }: Props) {
  const [value, setValue] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const name = value.trim()
    if (!name) {
      setError('Zadej přezdívku.')
      return
    }
    setJoining(true)
    setError(null)
    try {
      await onJoin(name)
    } catch {
      setError('Připojení se nepovedlo. Zkus to znovu.')
      setJoining(false)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-white px-6">
      <h1 className="text-3xl font-bold uppercase tracking-wide text-neutral-900">
        Osudové bingo
      </h1>
      <p className="mt-3 text-sm text-neutral-500">
        Zadej přezdívku a hraj o slávu u sudu.
      </p>
      <form onSubmit={submit} className="mt-10 flex w-full max-w-xs flex-col gap-4">
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Tvoje přezdívka"
          autoComplete="off"
          autoCapitalize="off"
          maxLength={30}
          className="w-full rounded-none border border-neutral-900 bg-white px-4 py-3 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:ring-1 focus:ring-neutral-900"
        />
        <button
          type="submit"
          disabled={joining}
          className="w-full rounded-none bg-neutral-900 py-3 text-base font-semibold uppercase tracking-wide text-white transition-colors active:bg-neutral-700 disabled:opacity-50"
        >
          {joining ? 'Vstupuji...' : 'Vstoupit'}
        </button>
        {error && <p className="text-center text-sm font-medium text-neutral-900">{error}</p>}
      </form>
    </main>
  )
}
