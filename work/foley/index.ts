import type { MoveSpec, Role } from '../choreography/index'
import { render } from './render'
import { scoreConversation, scoreCue, scoreMove, Score } from './score'
import type { Cue } from './score'
export type { Cue } from './score'

type Channel = 'board' | 'preview' | 'ui'
type Track = { buffer: AudioBuffer, channel: Channel, start: number }
type Playing = { source: AudioBufferSourceNode, level: GainNode, track: Track }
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
  private held = new Set<Track>()
  private paused = false
  private pausedAt = 0
  private last = new Map<Cue, number>()

  constructor(private readonly gameSeconds?: () => number) {}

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
        if (performance.now() > this.graceUntil) this.silence()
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
    // A draft mute can be cancelled without discarding a paused board.
    if (!this.audible) this.silence()
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(this.audible ? this.volume : 0, this.context.currentTime, .005)
    }
  }

  move(spec: MoveSpec, durationMs: number, pan = 0) {
    if (this.audible && this.context) return this.play(scoreMove(spec, durationMs, this.antics), pan)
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
    this.stopPreview()
    if(!this.audible||!this.context) return
    const score = typeof action==='object'&&'hits' in action ? action
      : reply ? scoreConversation(role, reply, seed, durationMs, names)
      : typeof action === 'string' ? scoreCue(action, role, seed, false, true, 1, names?.[0])
      : scoreMove(action, durationMs)
    // A clip can be scrubbed many times. Do not edit its original cue sheet.
    const cut=new Score(score.seed,durationMs/1000/rate)
    for(const hit of score.hits) {
      const beat=hit.at/score.seconds
      if(beat<from){
        // A held piano key may still be down at the playhead. A negative
        // start resumes its waveform without striking the hammer again.
        const stop=hit.sustain?.until
        if(!stop)continue
        const end=score.hits.find(other=>other.sound===stop&&other.at>hit.at)
        if(!end||end.at/score.seconds<=from)continue
      }
      cut.hits.push({...hit,at:(beat-from)*cut.seconds})
    }
    if(cut.hits.length)this.play(cut,0,'preview')
  }

  cue(kind: Cue, role: Role = 'p', pan = 0, stretch = 1, name?: string): void {
    if (!this.audible || !this.context) return
    const ui=kind==='ui'||kind==='select'||kind==='place'
    const now=ui?this.context.currentTime:this.clock()
    if (now - (this.last.get(kind) ?? -Infinity) < (debounce[kind] ?? .05)) return
    if (kind === 'talk' && now < this.holdTalkUntil) return
    this.last.set(kind, now)
    const score = scoreCue(kind, role, Math.floor(Math.random() * 0x100000000), this.fast, this.antics, stretch, name)
    if (kind.startsWith('slap') || kind.startsWith('mock') || kind === 'rude') this.holdTalkUntil = now + score.seconds
    this.play(score,pan,ui?'ui':'board')
  }

  private clock() {
    return this.gameSeconds?.() ?? this.context?.currentTime ?? 0
  }

  private play(score: Score, pan: number, channel:Channel='board') {
    const ctx = this.context
    if (!ctx || !this.master || (ctx.state !== 'running' && performance.now() > this.graceUntil)) return
    try {
      const track:Track={buffer:render(ctx,score,pan),channel,start:this.clock()}
      if(this.paused&&channel==='board') this.park(track)
      else this.start(track)
      return () => {
        this.held.delete(track)
        for(const voice of this.active)if(voice.track===track)this.fade(voice)
      }
    } catch {
      // Losing an output device mid-match should never block a chess move.
    }
  }

  private start(track:Track,from=0) {
    const ctx=this.context
    if(!ctx||!this.master||!this.audible||from>=track.buffer.duration)return
    try{
      const source=ctx.createBufferSource()
      source.buffer=track.buffer
      const level=ctx.createGain()
      if(from>0){
        level.gain.setValueAtTime(0,ctx.currentTime)
        level.gain.linearRampToValueAtTime(1,ctx.currentTime+.005)
      }
      source.connect(level).connect(this.master)
      const playing = { source, level, track }
      source.onended = () => {
        this.active.delete(playing)
        source.disconnect()
        level.disconnect()
      }
      const oldest = this.active.values().next().value
      if (oldest && this.active.size >= 6) this.fade(oldest)
      source.start(0,from)
      this.active.add(playing)
    } catch {
      // The device can change while the board is paused.
    }
  }

  private park(track: Track) {
    const oldest=this.held.values().next().value
    if(oldest&&this.held.size>=6)this.held.delete(oldest)
    this.held.add(track)
  }

  /** The two boards follow one game clock. Menu taps and preview clips can
   * use the same device independently while that clock is stopped. */
  pauseBoard(pause:boolean) {
    if(this.paused===pause)return
    this.paused=pause
    if(pause){
      this.pausedAt=this.clock()
      for(const voice of this.active)if(voice.track.channel==='board'){
        this.park(voice.track)
        this.fade(voice)
      }
    } else {
      const now=this.clock()
      for(const track of this.held){
        const offset=Math.max(0,this.pausedAt-track.start)
        track.start=now-offset
        this.start(track,offset)
      }
      this.held.clear()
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

  stopPreview(): void {
    for(const voice of this.active)if(voice.track.channel==='preview')this.fade(voice)
  }

  stop(): void {
    this.held.clear()
    this.silence()
  }

  private silence(){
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
