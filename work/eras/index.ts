import type { Performer } from '../writers-room/cast'
import { captures, flirt } from '../writers-room/captures'
import { conversation } from '../writers-room/rivals'
import * as book from '../writers-room/repertoire'
import { other, say } from '../writers-room/scripts'
import * as medieval from './medieval'
import * as modern from './modern'
import type { Profiles, Duets } from './roles'

export type Era = 'court' | 'festival' | 'medieval' | 'modern'

const original = { book, captures, flirt, conversation, performer: (p: Performer) => p }
export type Production = typeof original

// Only replace the dialogue. The Director still makes every random choice,
// including whether to give an established rivalry precedence over a capture.
function stage(parts: Pick<Production, 'book' | 'captures' | 'flirt'> & {
  profiles: Profiles
  duets: Duets
}): Production {
  const cast = new Map<Performer, Performer>()
  return {
    book: parts.book,
    captures: parts.captures,
    flirt: parts.flirt,
    performer(p) {
      const role = parts.profiles[p.name]
      if (!role) return p
      if (!cast.has(p)) cast.set(p, { ...p, ...role })
      return cast.get(p)!
    },
    conversation(actor, partner) {
      const forward = parts.duets[actor]?.[partner]
      if (forward) return say(...forward)
      const reverse = parts.duets[partner]?.[actor]
      if (reverse) return other(...reverse)
      return conversation(actor, partner)
    },
  }
}

const productions = {
  court: original, festival: original, medieval: stage(medieval), modern: stage(modern),
}

export function productionFor(era: Era): Production {
  return productions[era]
}
