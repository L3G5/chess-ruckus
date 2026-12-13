import { props as groupSounds } from '../ru-ensemble-foley/props'
import { tieSounds } from '../ru-tie-foley/props'
import { pawnSounds } from '../ru-pawn-foley/props'
import { rookSounds } from '../ru-rook-foley/props'
import { queenSounds } from '../ru-queen-foley/props'
import { kingSounds } from '../ru-king-foley/props'
import { bishopSounds } from '../ru-bishop-foley/props'
import { knightSounds } from '../ru-knight-foley/props'
import { pairSounds } from '../ru-pair-foley/props'
import {storySounds} from '../ru-story-moves/sounds'
const props={...storySounds,...pairSounds,...groupSounds,...tieSounds,...pawnSounds,...rookSounds,...queenSounds,...kingSounds,...bishopSounds,...knightSounds}

// Original short, mono performances. The mixer reuses these at different
// pitches and positions. A second take of each keeps repeated contacts alive.
export const Hz = 24000
const tau = 2 * Math.PI
const buffer = (ms: number) => new Float32Array(Math.ceil(ms * Hz / 1000))
const ramp = (x: number) => Math.min(1, Math.max(0, x))

/** Decaying modes of a struck object. Each is frequency, relative weight
 * and decay time in milliseconds (time to fall to 1/e). */
type Mode = [number, number, number]
const modes = {
  // A damped board common to all bases. The second strike is the far
  // edge settling onto the felt, slightly later and darker than the first.
  wood: [[103,.37,29],[172,.81,26],[211,.69,24],[303,.74,15],[409,.44,14],
    [589,.54,11],[812,.39,9],[924,.39,8],[1372,.46,7],[1833,.36,7],[2830,.3,5],[4162,.21,3]],
  knock: [[258,.56,18],[404,.68,14],[617,.74,12],[995,.46,11],[1540,.63,9],
    [2039,.29,9],[2744,.46,5],[3750,.28,4]],
  stamp: [[122,.86,32],[196,.85,25],[304,.62,19],[414,.8,12],[816,.45,6],[1351,.28,4]],
  cork: [[455,.58,15],[837,.93,18],[1016,.54,10],[1533,.34,6],[2397,.53,3]],
  // Split modes of a glass rim. Most of the energy is below the bright edge.
  glass: [[533,.36,14],[991,.57,53],[1285,.84,95],[1291,.52,101],[2084,.39,53],
    [2785,.27,26],[3666,.21,18],[4362,.21,13]],
  // A plucked string tuned around D4. The short-lived pick speaks first.
  string: [[293.66,1,137],[587.5,.65,83],[882.3,.38,52],[1178,.21,40],
    [1475,.14,33],[2066,.17,20],[2690,.18,17],[4281,.12,10]],
} satisfies Record<string, Mode[]>

type Strike = keyof typeof modes
type Noise = () => number

function strike(kind: Strike, noise: Noise) {
  const pitched = kind === 'string'
  const glass = kind === 'glass'
  const out = buffer(pitched ? 650 : glass ? 465 : 165)
  const delay = Math.floor((kind === 'stamp' ? 12 : 5.4) * Hz / 1000 + 27 * noise())
  for (const [freq, weight, decay] of modes[kind]) {
    const omega = tau * freq / Hz * (1 + noise() * (pitched || glass ? .0006 : .028))
    const radius = Math.exp(-1000 / (Hz * decay))
    const a = 2 * radius * Math.cos(omega), b = radius * radius
    const gain = weight * Math.sin(omega) * (1 + .18 * noise())
    const bounce = gain * (freq < 900 ? .51 : .25)
    let x = 0, y = 0
    for (let i = 0; i < out.length; i++) {
      const input = i === 0 ? gain : i === delay && !pitched && !glass ? bounce : 0
      const next = a * x - b * y + input
      y = x
      x = next
      out[i] += x
    }
  }
  // Fine irregularities at the contact point, then a quieter secondary tap.
  let grain = 0
  const hard = kind === 'knock' || kind === 'wood'
  const surface = hard ? buffer(42).map(noise) : null
  const grainLow = surface && band(surface, 448, 310)
  const grainHigh = surface && band(surface, kind === 'knock' ? 2535 : 1730, 1650)
  for (let i = 0; i < 1000; i++) {
    grain += .55 * (noise() - grain)
    const t = i / Hz
    const crack = Math.exp(-287 * t) + .35 * Math.exp(-520 * Math.abs(t - delay / Hz))
    out[i] += grain * crack * (pitched ? .45 : glass ? .7 : 1.15)
    if (grainLow && grainHigh) out[i] += 1.2 * grainLow[i] * Math.exp(-110 * t) + 1.75 * grainHigh[i] * crack
  }
  return out
}

/** Give a breath, a scraping surface or a vocal tract a resonant band.
 * Normalize the impulse energy so the bandwidth also controls texture. */
function band(input: Float32Array, center: number, width: number) {
  const omega = tau * center / Hz
  const r = Math.exp(-Math.PI * width / Hz)
  const a = 2 * r * Math.cos(omega), b = r * r
  const gain = Math.sin(omega) * 2 * Math.sqrt(1 - r)
  let x = 0, y = 0
  const out = new Float32Array(input.length)
  for (let i = 0; i < out.length; i++) {
    const next = a * x - b * y + input[i] * gain
    y = x
    x = out[i] = next
  }
  return out
}

const textures = {
  felt: [157, 426, 528, 1840],
  glove: [225, 522, 390, 2510],
  clap: [124, 913, 814, 3140],
  paper: [194, 1680, 1270, 4210],
  whisper: [129, 1940, 762, 3620],
  air: [262, 356, 276, 1130],
} as const

function brush(kind: keyof typeof textures, noise: Noise) {
  const [ms, low, width, high] = textures[kind]
  const out = buffer(ms)
  const grain = out.map(noise)
  const body = band(grain, low, width)
  const edge = band(grain, high, 920)
  let flutter = 0
  for (let i = 0; i < out.length; i++) {
    const u = i / out.length
    flutter += .025 * (noise() - flutter)
    const arc = 4 * u * (1 - u)
    // The cuff accelerates past one's ear. Paper crumples in little bursts.
    // Palm, fingers and a short room response, all from one noise burst.
    const pressure = kind === 'clap'
      ? Math.exp(-20*u)+(u>.06?.71*Math.exp(-26*(u-.06)):0)+(u>.155?.39*Math.exp(-9*(u-.155)):0)
      : kind === 'glove' ? arc ** 5
      : kind === 'felt' ? arc * (.57 + .19 * Math.cos(31 * u) + 2.3 * flutter)
      : kind === 'paper'
      ? arc * (.16 + 19 * flutter * flutter)
      : arc * (.87 + 2.3 * flutter + .16 * Math.sin(15 * u))
    const tint = kind === 'whisper' ? .92 : kind === 'felt' ? .24 : .3 + u * .39
    out[i] = pressure * (body[i] + tint * edge[i])
  }
  return out
}

// The vowel changes independently of the note. No phonemes are read from
// dialogue. These are little wordless exclamations around the acting beats.
const vowels = {
  m: [267, 1050, 2270], uh: [546, 1190, 2490], oh: [454, 844, 2520],
  ah: [767, 1221, 2780], eh: [628, 1890, 2760], ee: [355, 2200, 3010],
}
type Vowel = keyof typeof vowels
type Line = [ms: number, start: number, turn: number, finish: number, from: Vowel, to: Vowel]
const lines = {
  yap: [122, 197, 282, 151, 'eh', 'uh'],
  // Quicker syllables for the tails of spoken lines. Each vowel has its own
  // contour so a string of remarks can change direction between breaths.
  chirp: [91, 246, 311, 254, 'ee', 'eh'],
  mutter: [157, 174, 151, 123, 'uh', 'm'],
  ask: [142, 167, 178, 287, 'oh', 'eh'],
  hic: [127, 127, 305, 237, 'uh', 'ee'],
  gasp: [153, 186, 286, 296, 'oh', 'ah'],
  grunt: [174, 113, 101, 86, 'uh', 'm'],
  aria: [323, 241, 351, 353, 'oh', 'ah'],
  squeak: [147, 161, 183, 341, 'm', 'ee'],
  hum: [192, 134, 158, 117, 'oh', 'm'],
} satisfies Record<string, Line>

function voice(kind: keyof typeof lines, noise: Noise) {
  const [ms, start, turn, finish, from, to] = lines[kind]
  const out = buffer(ms)
  let phase = 0, jitter = 0, last = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / Hz, u = i / out.length
    const breath = ramp(1 - t / .035)
    const pitch = start + (turn - start) * ramp(u * 2.6) + (finish - turn) * ramp((u - .46) * 2)
    const vibrato = .031 * Math.sin(tau * t * 6.2) * (kind === 'aria' ? u : .3)
    jitter += .013 * (noise() - jitter)
    phase = (phase + pitch * (1 + vibrato + jitter * .15) / Hz) % 1
    // Derivative of a soft opening, quicker closure, then a little turbulent air.
    const pulse = phase < .65 ? Math.sin(Math.PI * phase / .65) ** 2 * (.43 + phase) : 0
    const rough = kind === 'grunt' ? .31 * Math.sin(tau * t * 49) : 0
    const air = (kind === 'gasp' ? .082 : .009) + breath * .065
    out[i] = (pulse - last) * (1 + rough) * (1 - breath) + noise() * air
    last = pulse
  }
  const formants = (v: Vowel) => {
    const [a, b, c] = vowels[v]
    const first = band(out, a, 106), second = band(out, b, 136), third = band(out, c, 224)
    return first.map((x, i) => x + second[i] * .49 + third[i] * .19)
  }
  const open = formants(from), close = formants(to)
  for (let i = 0; i < out.length; i++) {
    const u = i / out.length, cross = ramp(u * 1.73 - .27)
    const end = kind === 'hic' ? ramp((.85 - u) * 21) : ramp((1 - u) * 3.1)
    const swell = kind === 'aria' ? .43 + .57 * ramp((u - .24) * 2) : 1
    out[i] = (open[i] * (1 - cross) + close[i] * cross) * ramp(u * 7) * end * swell
  }
  return out
}

// Little moving mechanisms. A gear spins down, a camera closes its shutter
// and cocks it again. Every click has a short metal edge and a duller body.
const mechanisms = {
  shutter:[155,[0,12,67,82,101],1390],
  ratchet:[195,[0,17,32,48,66,87,111,139,172],1760],
  reel:[209,[0,38,70,98,122,143,162,179,194],2730],
} satisfies Record<string,[number,number[],number]>
function mechanism(kind:keyof typeof mechanisms,noise:Noise){
  const [ms,clicks,pitch]=mechanisms[kind]
  const out=buffer(ms)
  for(const [j,at] of clicks.entries()){
    const start=Math.round(at*Hz/1000)
    const tone=pitch*(1+noise()*.11)
    const strength=kind==='shutter'?[.72,1,.68,.42,.24][j]:.79+.18*noise()
    for(let i=0;i<Hz*.032&&start+i<out.length;i++){
      const t=i/Hz,p=t*tau*tone
      out[i+start]+=strength*(Math.exp(-153*t)*(.36*Math.sin(p)+.46*Math.sin(p*.31))+
        Math.exp(-435*t)*(.88*noise()+.39*Math.sin(p*2.57)))
    }
  }
  return out
}

// The descending whistle and the elastic spring use continuous phase.
// Playback speed changes the timing of each cue, leaving its pitch intact.
const bends={
  ascend:[245,290,1130],descend:[308,1090,212],spring:[288,480,177],
  reverse:[94,712,710],skid:[211,675,424],hinge:[245,252,409],
} satisfies Record<string,[number,number,number]>
function bend(kind:keyof typeof bends,noise:Noise){
  const [ms,from,to]=bends[kind]
  const out=buffer(ms)
  const breath=band(out.map(noise),875,774)
  let phase=0
  const elastic=kind==='spring',rough=kind==='hinge'||kind==='skid'
  for(let i=0;i<out.length;i++){
    const t=i/Hz,u=i/out.length
    const contour=elastic?1-Math.exp(-t*10):u*(2-u)
    const vibrato=elastic?.41*Math.exp(-t*8)*Math.sin(tau*t*16):
      rough?.085*Math.sin(tau*t*23)+.04*noise():.008*Math.sin(tau*7*t)
    phase+=tau*(from+(to-from)*contour)*(1+vibrato)/Hz
    const envelope=elastic?ramp(t*530)*Math.exp(-9*t):
      kind==='reverse' ? ramp(t*164)*ramp((1-u)*6) : Math.sin(Math.PI*u)**.75
    const grain=rough?.53+.47*Math.sin(tau*(11+u*8)*t):1
    const body=Math.sin(phase)+(rough?.31:.09)*Math.sin(2*phase)
    out[i]=envelope*(grain*body+(rough?.23:.054)*breath[i])
  }
  return out
}

export type Sound = Strike | keyof typeof lines | keyof typeof textures | keyof typeof mechanisms | keyof typeof bends | keyof typeof props
export const isVoice = (kind: Sound) => kind in lines || kind === 'whisper'
const samples = new Map<string, Float32Array>()

/** Lazy, bounded cache. Only two seeds per sound ever occupy memory. */
export function sample(kind: Sound, take: number): Float32Array {
  const key = kind + (take & 1)
  const cached = samples.get(key)
  if (cached) return cached
  let state = 7813
  for (const char of key) state = Math.imul(state, 31) + char.charCodeAt(0)
  const noise = () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0
    return state / 2147483648
  }
  const out = kind in modes ? strike(kind as Strike, noise)
    : kind in mechanisms ? mechanism(kind as keyof typeof mechanisms, noise)
    : kind in bends ? bend(kind as keyof typeof bends, noise)
    : kind in textures ? brush(kind as keyof typeof textures, noise)
    : kind in props ? props[kind as keyof typeof props](Hz, noise, band)
    : voice(kind as keyof typeof lines, noise)
  let peak = 0
  for (let i = 0; i < out.length; i++) {
    out[i] *= ramp(i / 11) * ramp((out.length - 1 - i) / 180)
    peak = Math.max(peak, Math.abs(out[i]))
  }
  for (let i = 0; i < out.length; i++) out[i] /= peak
  samples.set(key, out)
  return out
}
