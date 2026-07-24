export const CARD_SIZE = 16
export const ROW_SIZE = 4

/** Fisher-Yates shuffle, returns a new array. */
export function shuffle<T>(items: T[]): T[] {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}

/** True when both cards have the same indices in the same order. */
export function sameCard(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i])
}

/**
 * Picks 16 unique random question indices in random order.
 * Rerolls on an exact match with an existing card, up to 20 attempts.
 */
export function generateCard(questionCount: number, existing: number[][]): number[] {
  const pool = Array.from({ length: questionCount }, (_, i) => i)
  let card: number[] = []
  for (let attempt = 0; attempt < 20; attempt++) {
    card = shuffle(pool).slice(0, CARD_SIZE)
    if (!existing.some((other) => sameCard(card, other))) return card
  }
  return card
}

/** Returns the index (0-3) of the first fully marked horizontal row, or null. */
export function winningRow(marked: boolean[]): number | null {
  if (!Array.isArray(marked) || marked.length !== CARD_SIZE) return null
  for (let row = 0; row < CARD_SIZE / ROW_SIZE; row++) {
    const start = row * ROW_SIZE
    if (marked.slice(start, start + ROW_SIZE).every(Boolean)) return row
  }
  return null
}

/** Doc id for a nickname: trimmed, lowercased, diacritics kept. */
export function playerId(nickname: string): string {
  return nickname.trim().toLowerCase()
}
