import type { Group, Mesh } from 'three'
import type { Piece, Role } from '../../work/chess/types'
import type { Face, Pose } from '../../work/choreography/model'

export type Era = 'medieval'|'modern'
export type Casting = {
  piece:Piece
  era:Era
  /** An adult's presentation for hair, costume tailoring and features. */
  feminine:boolean
  /** Stable personal variation. */
  seed:number
}
export interface Portrait {
  root:Group
  /** Palette sRGB hex string for the neck and hands to match. */
  skin:string
  /** Iris displacement in thousandths of a square before role scaling. */
  express(face:Face,blink:number,x?:number,y?:number):void
  mask(covered:boolean):void
  dispose?():void
}
export interface Wardrobe {
  /** Waist, chest and articulated arms, stationary parent pivot at (0,0,0). */
  body:Group
  /** Any hat/crown/helmet. Same frame as Portrait.root. */
  hat:Group
  handAnchor(side:-1|1):Mesh
  gesture(p:Pose):void
}
export const humanEyeY:Record<Role,number>={p:.713,n:.76,b:.78,r:.75,q:.805,k:.815}
// Coordinates BEFORE overall role scale. 1 unit = one board square, Y up,
// +Z points toward viewer, +X viewer's right. Eye center is (0,0,.139),
// chin at y=-.169, scalp y=.19, half width .146 inside hair, back z=-.158.
// Root origin of portrait (0,humanEyeY[role],.023) relative to body frame.
// Body includes neck to y=eyeY-.075. Waist radius .18 at y=.153 on the plinth.
// Animation offsets to the arms are from (±.31,.37,.10) at unscaled rest.
