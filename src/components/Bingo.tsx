import { useCallback, useEffect, useRef, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import confetti from 'canvas-confetti'
import { db } from '../lib/firebase'
import { CARD_SIZE, winningRow } from '../lib/game'
import { QUESTIONS } from '../questions'
import type { Player } from '../types'
import WinOverlay from './WinOverlay'

type Props = {
  playerKey: string
  onReset: () => void
}

type Toast = {
  id: number
  text: string
}

function fireConfetti() {
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 } })
  window.setTimeout(() => {
    confetti({ particleCount: 60, spread: 110, origin: { y: 0.6 } })
  }, 300)
}

export default function Bingo({ playerKey, onReset }: Props) {
  const [player, setPlayer] = useState<Player | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [winners, setWinners] = useState<string[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [overlayOpen, setOverlayOpen] = useState(false)
  const prevWon = useRef<Map<string, boolean> | null>(null)
  const winPending = useRef(false)
  const toastId = useRef(0)
  // Latest marks, updated synchronously; rapid taps must not overwrite
  // each other while React state and the Firestore echo lag behind.
  const markedRef = useRef<boolean[] | null>(null)

  const pushToast = useCallback((text: string) => {
    const id = ++toastId.current
    setToasts((current) => [...current, { id, text }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 4000)
  }, [])

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'players'),
      (snapshot) => {
        const firstSnapshot = prevWon.current === null
        const wonNow = new Map<string, boolean>()
        const winnersNow: string[] = []
        let self: Player | null = null
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Player
          wonNow.set(docSnap.id, data.won === true)
          if (data.won) winnersNow.push(data.nickname)
          if (docSnap.id === playerKey) {
            // A malformed doc (direct Firestore write) must not crash the app.
            self = {
              ...data,
              marked:
                Array.isArray(data.marked) && data.marked.length === CARD_SIZE
                  ? data.marked
                  : Array<boolean>(CARD_SIZE).fill(false),
              card: Array.isArray(data.card) ? data.card : [],
            }
            markedRef.current = self.marked
          } else if (!firstSnapshot && data.won && !prevWon.current?.get(docSnap.id)) {
            pushToast(`${data.nickname} má bingo! 🍻`)
          }
        })
        prevWon.current = wonNow
        setWinners(winnersNow)
        setPlayer(self)
        setLoaded(true)
      },
      () => setLoaded(true),
    )
    return unsubscribe
  }, [playerKey, pushToast])

  // Win detection: the won flag in Firestore is the source of truth,
  // winPending only guards against a double write before the echo arrives.
  useEffect(() => {
    if (!player || player.won || winPending.current) return
    if (winningRow(player.marked) === null) return
    winPending.current = true
    updateDoc(doc(db, 'players', playerKey), {
      won: true,
      wonAt: serverTimestamp(),
    }).catch(() => {
      winPending.current = false
    })
    setOverlayOpen(true)
    fireConfetti()
  }, [player, playerKey])

  // Delsi otazky dostanou mensi pismo, aby se cista vesly do dlazdice.
  const tileTextClass = (text: string) => {
    if (text.length <= 20) return 'text-[11px]'
    if (text.length <= 30) return 'text-[10px]'
    return 'text-[9px]'
  }

  const toggle = (index: number) => {
    if (!player || !markedRef.current) return
    const next = markedRef.current.slice()
    next[index] = !next[index]
    markedRef.current = next
    setPlayer((current) => (current ? { ...current, marked: next } : current))
    updateDoc(doc(db, 'players', playerKey), { marked: next }).catch(() => {})
  }

  if (!loaded) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-white">
        <p className="text-neutral-500">Načítám...</p>
      </main>
    )
  }

  if (!player) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-neutral-600">
          Tvoje karta se nenašla. Vstup znovu, prosím.
        </p>
        <button
          onClick={onReset}
          className="rounded-none bg-neutral-900 px-6 py-3 font-semibold uppercase tracking-wide text-white active:bg-neutral-700"
        >
          Zpět na začátek
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-dvh bg-white px-3 pb-10 pt-8">
      <header className="mx-auto max-w-md text-center">
        <h1 className="text-2xl font-bold uppercase tracking-wide text-neutral-900">
          Osudové bingo
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {player.nickname}
          {player.won ? ' (už máš bingo)' : ''}
        </p>
      </header>

      <div className="mx-auto mt-5 grid max-w-md grid-cols-4 gap-2">
        {player.card.map((questionIndex, index) => {
          const marked = player.marked[index]
          const question = QUESTIONS[questionIndex] ?? ''
          return (
            <button
              key={index}
              onClick={() => toggle(index)}
              className={
                'relative flex aspect-square items-center justify-center break-words rounded-none border border-neutral-900 p-1.5 text-center leading-tight transition-colors ' +
                tileTextClass(question) +
                ' ' +
                (marked
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-900')
              }
            >
              {marked && (
                <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-none bg-white text-[9px] font-bold text-neutral-900">
                  ✓
                </span>
              )}
              {question}
            </button>
          )
        })}
      </div>

      <p className="mx-auto mt-5 max-w-md text-center text-xs text-neutral-400">
        Odškrtni, co se stalo. Bingo je celá vodorovná řada.
      </p>

      {winners.length > 0 && (
        <p className="mx-auto mt-2 max-w-md text-center text-xs text-neutral-500">
          Bingo už mají: {winners.join(', ')}
        </p>
      )}

      <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="rounded-none bg-neutral-900 px-4 py-2 text-sm text-white"
          >
            {toast.text}
          </div>
        ))}
      </div>

      {overlayOpen && <WinOverlay onClose={() => setOverlayOpen(false)} />}
    </main>
  )
}
