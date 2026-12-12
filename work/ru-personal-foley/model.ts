import type { Sound } from '../foley/instruments'
import type { courtParts } from '../ru-personal-court'
import type { medievalParts } from '../ru-personal-medieval'
import type { modernParts } from '../ru-personal-modern'

export type Character = keyof typeof courtParts | keyof typeof medievalParts | keyof typeof modernParts
export type Delivery = 'tell' | 'ask' | 'call' | 'snap' | 'soft' | 'flat' | 'wait' | 'after'

// The integer part selects the line, the fraction marks the audible accent.
// Unspecified pan follows the speaker. Weight is relative to the instrument.
export type Cue = readonly [mark:number, sound:Sound, pitch?:number, pan?:number, weight?:number]
export type Sheet = readonly [voices:readonly [Delivery,Delivery,Delivery], ...cues:Cue[]]
export type Book = Record<Character, Sheet>
