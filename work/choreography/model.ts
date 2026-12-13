/**
 * Board-space rig contract. One unit is a square. At rest actors look down
 * local +Z, local +Y is up, and local +X is to the viewer's right.
 */
export type Role = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type Face = 'neutral' | 'smile' | 'smug' | 'angry' | 'scared' | 'shock' | 'sad' | 'oops' | 'kiss'
export type Gesture = 'fist' | 'open' | 'point' | 'rude'
export type Side = -1 | 1
export type Special = 'castle' | 'castle960' | 'enPassant' | 'drop' | 'promotion'
export type Reaction =
  | 'slap' | 'dodge' | 'mock' | 'rude' | 'glare'
  | 'check' | 'alarm' | 'cheer' | 'mate' | 'draw'
  | 'shuffle' | 'parcel' | 'talk' | 'select'

export interface Glove {
  /** Position deltas from local (-/+.31, .37, .10), in square units. */
  x: number
  y: number
  z: number
  roll: number
  scale: number
  gesture: Gesture
  /** Blend into an overhand grasp of a horizontal handle, from 0 to 1. */
  grasp?: number
  /** Twist around the length of the glove, in radians, to offer a palm. */
  cup?: number
  /** Keep this elbow inside a crowded rank during a group gesture. */
  compact?: boolean
  /** Adjustment in squares for the shorter fingers and shallower human face. */
  humanOffset?: { y: number, z: number }
}

export interface Pose {
  /** Path fraction: mix(start, end, advance). Stationary actors report 0. */
  advance: number
  /** Positive along the local +X of a frame looking along the path. */
  side: number
  /** Offset toward the other actor in squares, including a hinge on the spot. */
  forward?:number
  /** Actual plinth radius when a specific cast leans deeply. */
  sole?:number
  /** Height above the board. */
  lift: number
  /** Uniform scaling, including arrival from / removal to 0. */
  scale: number
  /** Y multiplier. Apply 1 / sqrt(stretch) to X,Z to keep volume. */
  stretch: number
  /** Multiply by the shortest angle from rest to travel/partner, then add yaw. */
  aim: number
  /** A carved knight faces front for this portion of the turn. */
  faceFront?:number
  /** Local angles in radians. Euler YXZ. Positive pitch tips toward +Z. */
  yaw: number
  pitch: number
  roll: number
  headYaw: number
  headPitch: number
  headRoll: number
  /** Optional direction within the face, from -1 to 1. Used in a
   * close-up when the eyes notice something before the head does. */
  lookX?: number
  lookY?: number
  /** 0 = open, 1 = shut. */
  blink: number
  face: Face
  left: Glove
  right: Glove
}

export interface MoveSpec {
  role: Role
  /** Body proportions for the two performers. */
  style?: import('../eras').Era
  /** A neighbouring actor on the board limits a deep lean. */
  crowded?: boolean
  /** Near hand chosen at the start of a shot. Kept fixed during an orbit. */
  cameraSide?: Side
  /** A portrait on the lead or partner needs extra room. */
  photo?:boolean
  /** Use the same integer for each track of the move. */
  seed: number
  /** Euclidean length in square units. May be 0 for drops and Chess960. */
  distance: number
  captured?: Role
  special?: Special
  /** Destination role chosen for a pawn promotion. */
  promotion?: 'q' | 'n' | 'b' | 'r'
  /** In Chess960 one actor can already be on the right file. */
  stationary?: 'king' | 'rook'
  /** Override seeded choice of move variant (zero-based). */
  variant?: number
  /** Suppress stunts, bounce and spin, keep the path and a short scale-out. */
  reduced?: boolean
  /** Enable optional flirting. Default is off. */
  cheeky?: boolean
  /** Select the second performance for this pair of roles. */
  encore?: boolean
  /** Third capture, from the Russian sketch repertoire. */
  interlude?: boolean
  /** Keep a handheld prop on the clear side for a full live close-up. */
  propSide?: Side
  /** Stretch the approach and exit on the shared presentation clock. */
  slow?: boolean
}

/** A fresh, mutable rest pose. Each sampler call returns independent objects. */
export function restPose(advance = 0): Pose {
  return {
    advance, side: 0, lift: 0, scale: 1, stretch: 1, aim: 0,
    yaw: 0, pitch: 0, roll: 0, headYaw: 0, headPitch: 0, headRoll: 0,
    blink: 0, face: 'neutral',
    left:  { x: 0, y: 0, z: 0, roll: 0, scale: 1, gesture: 'fist' },
    right: { x: 0, y: 0, z: 0, roll: 0, scale: 1, gesture: 'fist' },
  }
}
