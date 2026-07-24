import type { Timestamp } from 'firebase/firestore'

export type Player = {
  nickname: string
  card: number[]
  marked: boolean[]
  createdAt: Timestamp | null
  won: boolean
  wonAt: Timestamp | null
}
