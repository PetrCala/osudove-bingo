import { useCallback, useState } from 'react'
import { collection, doc, getDocs, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './lib/firebase'
import { CARD_SIZE, generateCard, playerId } from './lib/game'
import { QUESTIONS } from './questions'
import Landing from './components/Landing'
import Bingo from './components/Bingo'

const STORAGE_KEY = 'osudove-bingo:nickname'

export default function App() {
  const [nickname, setNickname] = useState<string | null>(
    () => localStorage.getItem(STORAGE_KEY),
  )

  const join = useCallback(async (raw: string) => {
    const name = raw.trim()
    if (!name) return
    const id = playerId(name)
    const ref = doc(db, 'players', id)
    // Card is prepared outside the transaction; the transactional read
    // guarantees two devices joining with the same nickname at once cannot
    // overwrite an existing player's card.
    const all = await getDocs(collection(db, 'players'))
    const existing: number[][] = []
    all.forEach((d) => {
      const card = d.get('card')
      if (Array.isArray(card)) existing.push(card as number[])
    })
    const freshCard = generateCard(QUESTIONS.length, existing)
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      if (snap.exists()) return
      tx.set(ref, {
        nickname: name,
        card: freshCard,
        marked: Array<boolean>(CARD_SIZE).fill(false),
        createdAt: serverTimestamp(),
        won: false,
        wonAt: null,
      })
    })
    localStorage.setItem(STORAGE_KEY, name)
    setNickname(name)
  }, [])

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setNickname(null)
  }, [])

  if (nickname === null) {
    return <Landing onJoin={join} />
  }
  return <Bingo playerKey={playerId(nickname)} onSwitch={join} onReset={reset} />
}
