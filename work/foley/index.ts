import type { MoveSpec, Role } from '../choreography/index'
import { render } from './render'
import { scoreConversation, scoreCue, scoreMove } from './score'
import type { Cue, Score } from './score'
export type { Cue } from './score'

type Playing = { source: AudioBufferSourceNode, level: GainNode }
type WebKitWindow = Window & { webkitAudioContext?: typeof AudioContext }
type PerformanceOptions = { speed?: string, antics?: boolean }

const debounce: Partial<Record<Cue, number>> = {
  select: .06, ui: .045, talk: .32, parcel: .14, shuffle: .38, mate: .8, win: .8, draw: .8,
}

// Leave individual pieces untouched. Catch coincidences between two boards
// or many voices at once without a compressor's lookahead on every footfall.
const curve = Float32Array.from({ length: 2049 }, (_, i) => {
  const x = i / 1024 - 1
  const above = Math.abs(x) - .44
  return above <= 0 ? x : Math.sign(x) * (.44 + .32 * Math.tanh(above / .32))
})

/** One instance per game, including both boards. Pan is -1 (left) to 1 (right). */
export class Foley {
  private context?: AudioContext
  private master?: GainNode
  private disposed = false
  private volume = .64
  private enabled = true
  private fast = false
  private antics = true
  private graceUntil = 0
  private holdTalkUntil = 0
  private active = new Set<Playing>()
  private last = new Map<Cue, number>()

  private get audible() {
    return !this.disposed && this.enabled && this.volume > 0
  }

  /** Call synchronously from pointerdown or keydown. Safe on every gesture. */
  unlock(): void {
    if (!this.audible || typeof window === 'undefined') return
    try {
      if (!this.context || this.context.state === 'closed') {
        this.active.clear()
        this.last.clear()
        this.holdTalkUntil = 0
        const Create = window.AudioContext ?? (window as WebKitWindow).webkitAudioContext
        if (!Create) return
        const ctx = new Create()
        const limiter = ctx.createWaveShaper()
        limiter.curve = curve
        const master = ctx.createGain()
        master.gain.value = this.volume
        master.connect(limiter).connect(ctx.destination)
        this.context = ctx
        this.master = master
        // Older iOS hosts require a source started inside the gesture.
        const tick = ctx.createBufferSource()
        tick.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        tick.connect(master)
        tick.start()
      }
      const ctx = this.context
      if (ctx.state !== 'running') {
        if (performance.now() > this.graceUntil) this.stop()
        // Permit a gesture's own tap while resume is pending. Never queue
        // computer moves indefinitely while the page is in the background.
        this.graceUntil = performance.now() + 160
        void ctx.resume().catch(() => { this.graceUntil = 0 })
      }
    } catch {
      // Privacy modes and some embedded browsers disable device audio.
    }
  }

  configure(enabled: boolean, volume: number, options: PerformanceOptions = {}): void {
    this.enabled = enabled
    this.fast = options.speed === 'fast'
    this.antics = options.antics !== false
    this.volume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0
    if (!this.audible) this.stop()
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(this.audible ? this.volume : 0, this.context.currentTime, .005)
    }
  }

  move(spec: MoveSpec, durationMs: number, pan = 0): void {
    if (this.audible && this.context) this.play(scoreMove(spec, durationMs, this.antics), pan)
  }

  /** A single line on the board can overlap the previous move or check. */
  line(score:Score,pan:number) {
    if(this.audible&&this.context&&this.antics&&score.hits.length)return this.play(score,pan)
  }

  /** Resume a library clip at an arbitrary playhead without lowering pitch. */
  preview(
    action: MoveSpec | Cue | Score, role: Role, durationMs: number, seed: number, from: number, rate: number,
    reply?: Role, names?: readonly [string, string?],
  ) {
    this.stop()
    if(!this.audible||!this.context) return
    const score = typeof action==='object'&&'hits' in action ? action
      : reply ? scoreConversation(role, reply, seed, durationMs, names)
      : typeof action === 'string' ? scoreCue(action, role, seed, false, true, 1, names?.[0])
      : scoreMove(action, durationMs)
    for(let i=score.hits.length-1;i>=0;i--){
      const beat=score.hits[i].at/score.seconds
      if(beat<from) score.hits.splice(i,1)
      else score.hits[i].at=(beat-from)*durationMs/1000/rate
    }
    this.play(score,0)
  }

  cue(kind: Cue, role: Role = 'p', pan = 0, stretch = 1, name?: string): void {
    if (!this.audible || !this.context) return
    const now = this.context.currentTime
    if (now - (this.last.get(kind) ?? -Infinity) < (debounce[kind] ?? .05)) return
    if (kind === 'talk' && now < this.holdTalkUntil) return
    this.last.set(kind, now)
    const score = scoreCue(kind, role, Math.floor(Math.random() * 0x100000000), this.fast, this.antics, stretch, name)
    if (kind.startsWith('slap') || kind.startsWith('mock') || kind === 'rude') this.holdTalkUntil = now + score.seconds
    this.play(score, pan)
  }

  private play(score: Score, pan: number) {
    const ctx = this.context
    if (!ctx || !this.master || (ctx.state !== 'running' && performance.now() > this.graceUntil)) return
    try {
      const source = ctx.createBufferSource()
      source.buffer = render(ctx, score, pan)
      const level = ctx.createGain()
      source.connect(level).connect(this.master)
      const playing = { source, level }
      source.onended = () => {
        this.active.delete(playing)
        source.disconnect()
        level.disconnect()
      }
      const oldest = this.active.values().next().value
      if (oldest && this.active.size >= 6) this.fade(oldest)
      source.start()
      this.active.add(playing)
      return ()=>{if(this.active.has(playing))this.fade(playing)}
    } catch {
      // Losing an output device mid-match should never block a chess move.
    }
  }

  private fade(playing: Playing) {
    const { source, level } = playing
    const now = source.context.currentTime
    level.gain.setValueAtTime(1, now)
    level.gain.linearRampToValueAtTime(0, now + .008)
    source.stop(now + .009)
    this.active.delete(playing)
  }

  stop(): void {
    for (const voice of this.active) this.fade(voice)
    this.last.clear()
    this.holdTalkUntil = 0
  }

  dispose(): void {
    this.disposed = true
    this.stop()
    if (this.context && this.context.state !== 'closed') void this.context.close().catch(() => {})
    this.context = undefined
    this.master = undefined
  }
}
