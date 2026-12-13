import type { Variation } from '../russian-comedy/street'
import type { Piece } from '../chess/index'
import type { PersonalAct } from '../russian-comedy/personal'
import type { Chapter } from '../russian-comedy/serials'
import type { Situation } from '../russian-comedy/stories'

export interface BanterSettings {
  /** How often to show dialogue. Silent stage business has its own switch. */
  frequency: 'off' | 'rare' | 'normal' | 'often'
  language: boolean
  cheeky: boolean
  antics: boolean
}

export interface Actor {
  name: string
  /** One-sentence program note for the setup screen. */
  bio: string
  /** A character's audition line. Always safe in the default mode. */
  sample: string
}

export interface Line {
  speaker: Piece
  /** Falls back to the last occupied square for an exiting performer. */
  square: number
  text: string
}

export interface Stunt {
  /** Pair the actor's reaction with dodge (slap) or glare (mock, rude). */
  kind: 'slap' | 'mock' | 'rude'
  variant?: Variation
  actor: Piece
  target: Piece
}

/** A and B in script order. B can be the first voice in the scene. */
export interface TableAct {
  key: Situation
  row: number
  cast: readonly [Piece,Piece]
}

export interface Scene {
  chorus?: boolean
  exchange?: TableAct
  serial?: Chapter
  personal?: PersonalAct
  /** Sequential. An empty array denotes a silent gag. */
  lines: Line[]
  /** Preserve the line's original rating for the game record and replay. */
  language?: boolean
  cheeky?: boolean
  stunt?: Stunt
  /** Pass to the knight/queen capture animation in either direction. */
  flirt?: boolean
}
