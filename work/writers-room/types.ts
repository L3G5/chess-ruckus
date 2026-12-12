import type { Piece } from '../chess/index'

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
  variant?: 1 | 2
  actor: Piece
  target: Piece
}

export interface Scene {
  /** Sequential. An empty array denotes a silent gag. */
  lines: Line[]
  /** Preserve the line's original rating for the game record and replay. */
  language?: boolean
  stunt?: Stunt
  /** Pass to the knight/queen capture animation in either direction. */
  flirt?: boolean
}
