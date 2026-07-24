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
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#17120e] px-6">
      <h1 className="font-serif text-4xl font-bold tracking-wide text-amber-200">
        Osudové bingo
      </h1>
      <p className="mt-2 text-sm text-stone-400">
        Zadej přezdívku a hraj o slávu u sudu.
      </p>
      <form onSubmit={submit} className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Tvoje přezdívka"
          autoComplete="off"
          autoCapitalize="off"
          maxLength={30}
          className="w-full rounded-xl border border-amber-200/15 bg-[#241b13] px-4 py-3 text-base text-amber-50 placeholder:text-stone-500 outline-none focus:border-amber-400/60"
        />
        <button
          type="submit"
          disabled={joining}
          className="w-full rounded-xl bg-amber-400 py-3 text-base font-semibold text-stone-950 transition-colors active:bg-amber-300 disabled:opacity-50"
        >
          {joining ? 'Vstupuji...' : 'Vstoupit'}
        </button>
        {error && <p className="text-center text-sm text-red-400">{error}</p>}
      </form>
    </main>
  )
}
