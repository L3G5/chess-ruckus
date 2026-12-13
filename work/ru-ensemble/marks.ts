import type { Face, Gesture, Role } from '../choreography/model'

/** Wrist in the local frame, X positive away from the chest. A positive
 * angle turns the fingers in. Marks are mirrored along with the eyeline. */
export type Wrist = readonly [x: number, y: number, z: number, angle: number, gesture: Exclude<Gesture,'rude'>]
export const fist = (x:number, y:number, z:number, roll=0):Wrist => [x,y,z,roll,'fist']
export const palm = (x:number, y:number, z:number, roll=0):Wrist => [x,y,z,roll,'open']
export const finger = (x:number, y:number, z:number, roll=0):Wrist => [x,y,z,roll,'point']

export const hip = fist(.26,.25,.169,.46)
export const back = fist(.315,.275,-.045,-.43)
export const chest = fist(.143,.412,.286,.89)
export const belt = fist(.136,.254,.274,.7)
export const ear = palm(.329,.696,.113,.19)
export const high = palm(.295,.868,.113,.19)
export const pole = fist(.313,.894,.122,.1)
export const stop = palm(.246,.513,.238,.015)
export const wait = palm(.298,.339,.165,.12)
export const brow = palm(.191,.806,.279,1.19)
export const cheek = fist(.25,.607,.21,.34)
export const chin = fist(.10,.546,.313,.68)
export const point = finger(.294,.761,.126,.1)
export const star = finger(.312,.927,.082,-.081)
export const aside = finger(.17,.48,.28,-1.16)
export const hush = finger(.125,.454,.32,.23)
export const hold = fist(.247,.49,.245)
export const scoop = palm(.164,.302,.273,.86)
export const push = palm(.132,.48,.325,.099)
export const mask = palm(.14,.625,.33,.122)
export const down = palm(.303,.226,.114,-.31)

export type Attitude = {
  /** Gaze and nod in head space, tilt toward the trailing shoulder. */
  look?: number; nod?: number; tilt?: number
  /** Turn toward the leading hand, lean toward the trailing side. */
  turn?: number; lean?: number; bow?: number
  /** Raise or lower the shoulders via a change in height. */
  rise?: number
}

export function pose(face: Face, lead: Wrist, trail: Wrist, body:Attitude={}) {
  return {face,lead,trail,...body}
}
export type Picture = ReturnType<typeof pose>

/** Arrival, contact, answer. The final entry is a fourth beat for mate. */
export type Score = Record<Role,readonly [Picture, Picture, Picture, Picture]>
