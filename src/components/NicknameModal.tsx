import { useState, type FormEvent } from 'react'

type Props = {
  current: string
  onSwitch: (nickname: string) => Promise<void>
  onClose: () => void
}

export default function NicknameModal({ current, onSwitch, onClose }: Props) {
  const [value, setValue] = useState(current)
  const [switching, setSwitching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const name = value.trim()
    if (!name) {
      setError('Zadej přezdívku.')
      return
    }
    setSwitching(true)
    setError(null)
    try {
      await onSwitch(name)
      onClose()
    } catch {
      setError('Připojení se nepovedlo. Zkus to znovu.')
      setSwitching(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 px-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-center text-lg font-semibold text-stone-800">
          Změnit přezdívku
        </h2>
        <p className="mt-1 text-center text-xs text-stone-500">
          Stejná přezdívka tě vrátí ke stejné kartě.
        </p>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Tvoje přezdívka"
            autoComplete="off"
            autoCapitalize="off"
            maxLength={30}
            className="w-full rounded-2xl border border-orange-200 bg-white/90 px-4 py-3 text-base text-stone-800 shadow-sm outline-none transition-colors focus:border-emerald-400"
          />
          <button
            type="submit"
            disabled={switching}
            className="w-full rounded-full bg-emerald-500 py-3 text-base font-semibold text-white shadow-md shadow-emerald-500/25 transition-all duration-150 active:scale-95 active:bg-emerald-600 disabled:opacity-50"
          >
            {switching ? 'Měním...' : 'Změnit'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-1 text-sm text-stone-400 active:text-stone-600"
          >
            Zrušit
          </button>
          {error && <p className="text-center text-sm text-red-600">{error}</p>}
        </form>
      </div>
    </div>
  )
}
