import type { Face, Gesture, Glove, Pose, Role, Side } from './model'

export const TAU = 2 * Math.PI

export const clamp = (x: number, lo = 0, hi = 1) => x < lo ? lo : x > hi ? hi : x

/** Segment clock with a hard start and stop. */
export const phase = (t: number, start: number, end: number) => clamp((t - start) / (end - start))

/** Ease with stationary endpoints. */
export function ease(x: number) {
  return x * x * (3 - 2 * x)
}

export const ramp = (t: number, start: number, end: number) => ease(phase(t, start, end))

/** Attack, hold and release a pose. */
export const beat = (t: number, start: number, peak: number, stop: number, end: number) =>
  ramp(t, start, peak) * (1 - ramp(t, stop, end))

export const accent = (t: number, start: number, peak: number, end: number) =>
  beat(t, start, peak, peak, end)

/** Ballistic arc with a fast departure, gravity and a definite landing. */
export function arc(t: number, start = 0, end = 1) {
  const u = phase(t, start, end)
  return 4 * u * (1 - u)
}

/** Split a normalized path into n arcs. Returns zero at the final endpoint. */
export function skips(u: number, n: number) {
  const x = u * n
  return arc(x - Math.floor(x))
}

export const wave = (u: number, cycles = 1, offset = 0) => Math.sin(TAU * (u * cycles + offset))

/** A stable integer hash, indexed per channel so adding a beat cannot affect another. */
export function random(seed: number, channel = 0) {
  let x = ((seed | 0) + Math.imul(channel + 1, 0x9e3779b9)) | 0
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad)
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97)
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296
}

/** The performer's hands, the prop and the sound all use this take's tempo. */
const drift = (seed: number) => .023 * (random(seed, 2) * 2 - 1)
export const gestureTime = (seed: number, t: number) => t + drift(seed) * wave(t)

/** Invert the small timing variation to put a sound at a specific gesture.
 * The correction's slope stays below .145, so seven iterations suffice. */
export function gestureCue(seed: number, mark: number) {
  const d = drift(seed)
  let t = mark
  for(let i=0;i<7;i++) t=mark-d*wave(t)
  return t
}

export const mirror = (seed: number, channel = 0): Side => random(seed, channel) < .5 ? -1 : 1
export const opposite = (s: Side): Side => s === 1 ? -1 : 1
export const glove = (p: Pose, s: Side): Glove => s === 1 ? p.right : p.left

/**
 * Animate one hand, measured outwards from the rest socket. A negative "out"
 * brings the hand toward the heart. All channels are deltas, so weights can layer.
 */
export function hand(
  p: Pose, which: Side, weight: number,
  out: number, up: number, forward: number, turn = 0,
  gesture?: Gesture, swell = 0,
) {
  const h = glove(p, which)
  h.x += which * weight * out
  h.y += weight * up
  h.z += weight * forward
  h.roll += which * weight * turn
  h.scale += weight * swell
  if (gesture && weight > .28) h.gesture = gesture
}

export function both(
  p: Pose, weight: number,
  out: number, up: number, forward: number, turn = 0,
  gesture?: Gesture, swell = 0,
) {
  hand(p, -1, weight, out, up, forward, turn, gesture, swell)
  hand(p, 1, weight, out, up, forward, turn, gesture, swell)
}

export function emote(p: Pose, face: Face, weight: number) {
  if (weight > .25) p.face = face
}

export function blink(p: Pose, weight: number) {
  p.blink = Math.max(p.blink, weight)
}

/** Radius of the lower lip, measured at the contact plane for each role. */
const sole: Record<Role, number> = { p: .277, n: .317, b: .306, r: .326, q: .314, k: .336 }

/** Roll around the edge of the base instead of tipping through the board. */
export function finish(p: Pose, role: Role) {
  p.stretch = clamp(p.stretch, .44, 1.46)
  p.scale = clamp(p.scale, 0, 1.25)
  p.aim = clamp(p.aim)
  const cosine = Math.cos(p.pitch) * Math.cos(p.roll)
  const sine = Math.sqrt(Math.max(0, 1 - cosine * cosine))
  const rocking = Math.max(0, (p.sole??sole[role]) * sine / Math.sqrt(p.stretch) - .001 * cosine * p.stretch)
  // Inverted airborne pieces flip around their middle, not around the foot.
  p.lift = Math.max(0, p.lift) + (rocking + Math.max(0, -cosine) * 1.04) * p.scale
  return p
}

/** Heights where another hand can offer a toast or a high five. */
export const faceHeight: Record<Role, number> = { p: .53, n: .67, b: .64, r: .60, q: .71, k: .74 }
