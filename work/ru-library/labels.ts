import { namesRu } from '../ru-classic/names'
import { rivals } from '../writers-room/rivals'

const roles = {
  Pawn: ['пешка', 'пешку', true],
  Knight: ['конь', 'коня', false],
  Bishop: ['слон', 'слона', false],
  Rook: ['ладья', 'ладью', true],
  Queen: ['ферзь', 'ферзя', false],
  King: ['король', 'короля', false],
} as const

/** Titles use the chess role for a queen. Her spoken lines remain feminine. */
export const labelsRu: Record<string, string> = { ...namesRu }

for (const [name, [subject, , feminine]] of Object.entries(roles)) {
  const start = subject[0].toUpperCase() + subject.slice(1)
  labelsRu[name] = start
  for (const [partner, [other, object]] of Object.entries(roles)) {
    labelsRu[name + ' & ' + partner] = start + ' и ' + other
    if (partner !== 'King') labelsRu[name + ' takes ' + partner] = start + ' берёт ' + object
  }
  for (const color of ['White', 'Black']) {
    const side = color === 'White' ? (feminine ? 'Белая' : 'Белый') : (feminine ? 'Чёрная' : 'Чёрный')
    for (const board of ['A', 'B']) {
      labelsRu[color + ' ' + name.toLowerCase() + ' · Board ' + board] = side + ' ' + subject + ' · Доска ' + board
    }
  }
}
for (const [actor, partners] of Object.entries(rivals)) {
  for (const partner of Object.keys(partners)) {
    labelsRu[actor + ' & ' + partner] = namesRu[actor] + ' и ' + namesRu[partner]
  }
}
