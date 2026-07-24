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
import NicknameModal from './NicknameModal'

type Props = {
  playerKey: string
  onSwitch: (nickname: string) => Promise<void>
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

export default function Bingo({ playerKey, onSwitch, onReset }: Props) {
  const [player, setPlayer] = useState<Player | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [winners, setWinners] = useState<string[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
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

  // Po prepnuti prezdivky zacina karta cista, bez stavu predchoziho hrace.
  useEffect(() => {
    setPlayer(null)
    setLoaded(false)
    setOverlayOpen(false)
    setMenuOpen(false)
    prevWon.current = null
    markedRef.current = null
    winPending.current = false
  }, [playerKey])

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
        // Prvni snapshot muze prijit z prazdne lokalni cache; bez tehle
        // podminky by se pred odpovedi serveru mihla hlaska o nenalezene karte.
        if (self || !snapshot.metadata.fromCache) setLoaded(true)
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
      <main className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-orange-100 via-amber-50 to-lime-100">
        <p className="text-stone-500">Načítám...</p>
      </main>
    )
  }

  if (!player) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-gradient-to-br from-orange-100 via-amber-50 to-lime-100 px-6">
        <p className="text-center text-stone-600">
          Tvoje karta se nenašla. Vstup znovu, prosím.
        </p>
        <button
          onClick={onReset}
          className="rounded-full bg-emerald-500 px-6 py-3 font-semibold text-white shadow-md shadow-emerald-500/25 transition-all duration-150 active:scale-95 active:bg-emerald-600"
        >
          Zpět na začátek
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-dvh bg-gradient-to-br from-orange-100 via-amber-50 to-lime-100 px-3 pb-8 pt-6">
      <button
        onClick={() => setMenuOpen(true)}
        aria-label="Menu"
        className="fixed right-2 top-2 z-30 flex h-10 w-10 items-center justify-center rounded-full text-xl text-stone-400 transition-colors active:bg-white/70"
      >
        ⋮
      </button>

      <header className="mx-auto max-w-md text-center">
        <h1 className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
          Osudové bingo
        </h1>
        <p className="mt-1 text-sm text-stone-500">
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
                'relative flex aspect-square items-center justify-center break-words rounded-2xl p-1.5 text-center leading-tight transition-all duration-150 active:scale-95 ' +
                tileTextClass(question) +
                ' ' +
                (marked
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                  : 'border border-orange-100 bg-white/90 text-stone-700 shadow-sm')
              }
            >
              {marked && (
                <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white/90 text-[9px] font-bold text-emerald-600">
                  ✓
                </span>
              )}
              {question}
            </button>
          )
        })}
      </div>

      <p className="mx-auto mt-4 max-w-md text-center text-xs text-stone-400">
        Odškrtni, co se stalo. Bingo je celá vodorovná řada.
      </p>

      {winners.length > 0 && (
        <p className="mx-auto mt-2 max-w-md text-center text-xs text-stone-500">
          Bingo už mají: {winners.join(', ')}
        </p>
      )}


      <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="rounded-full bg-stone-800/90 px-4 py-2 text-sm text-white shadow-lg"
          >
            {toast.text}
          </div>
        ))}
      </div>

      {overlayOpen && <WinOverlay onClose={() => setOverlayOpen(false)} />}

      {menuOpen && (
        <NicknameModal
          current={player.nickname}
          onSwitch={onSwitch}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </main>
  )
}
