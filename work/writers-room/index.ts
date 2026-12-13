import type { Move, Piece, Position, Played, Square } from '../chess/index'
import { RecentLines } from './recent'
import { moveAsides } from '../ru-quiet-lines'
import { clubPair } from './club'
import { attacks, kingSquare } from '../chess/legal'
import { partFor, type PersonalAct } from '../russian-comedy/personal'
import { latest, dialogue, type Chapter } from '../russian-comedy/serials'
import type { DeliveryCue } from '../russian-comedy/deliveries'
import { shortScripts, type Situation } from '../russian-comedy/stories'
import { companyFor, standIn, type Performer } from './cast'
import { productionFor, type Era, type Production } from '../eras'
import { tied,type GroupTake } from '../russian-comedy/ties'
import { company } from '../russian-comedy/chorus'
import { captureDialogue, pairReadings } from '../russian-comedy/pairs'
import { encoreScripts } from '../encore-writing'
import { gagLines } from '../gag-lines'
import { other, say, type Script } from './scripts'
import type { Actor, BanterSettings, Scene, Stunt } from './types'

export type { Actor, BanterSettings, Line, Scene, Stunt, TableAct } from './types'

/** Candidates for a performance. A move often has only one of these. */
export type Direction = {
  routine?:number
  actedCapture?:boolean
  encore?:boolean
  draw?:(kind:'slap'|'mock')=>Stunt['variant']
  interlude?:boolean
  serial?:Chapter
  previous?:Move
  character?:PersonalAct
  delivery?:DeliveryCue
  ensembleTake?:GroupTake
}

type CastMember = { piece: Piece, square: Square }
type Prompt = {
  chorus?: boolean
  actor: CastMember
  other?: CastMember
  scripts: Script[]
  routine?:number
  duet?:Script[]
  situation?: Situation
  fixedRow?: number
  serial?: Chapter
  character?: PersonalAct
  /** Chance to speak at normal frequency if the cooldown has elapsed. */
  chance: number
  stunt?: Stunt
  flirt?: boolean
}

const spacing = { off: Infinity, rare: 5, normal: 3, often: 1 }
const volume = { off: 0, rare: 0.35, normal: 1, often: 1.65 }

function distance(a: Square, b: Square): number {
  return Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)))
}

function ensemble(pos: Position): CastMember[] {
  return pos.board.flatMap((piece, square) => piece ? [{ piece, square }] : [])
}

/**
 * Own one Director per game. Pass both initial boards for bughouse so the
 * first courier to cross over will already have a name on the receiving end.
 * All state here concerns comedy. The board and move objects are read-only.
 */
export class Director {
  private cast: Map<string, Performer>
  private production: Production
  private random: () => number
  private ply = -1
  private spoke = -Infinity
  private acted = -Infinity
  private heard = new Set<string>()
  private tags = new Map<string, { text: string, ply: number }>()
  private homes = new Map<string, { square:Square, king:string }>()
  private lastFrom = new Map<string, Square>()
  private lastCapture?: string
  private missed?: { pair: string[], ply: number }

  constructor(initial: Position | Position[], random: () => number = Math.random, private era: Era = 'court',
    private recent = new RecentLines()) {
    this.cast = companyFor(initial)
    for (const board of Array.isArray(initial) ? initial : [initial]) {
      const king = board.board[kingSquare(board,'w')]!.id
      for (const {piece, square} of ensemble(board)) this.homes.set(piece.id, { square, king })
    }
    this.production = productionFor(era)
    this.random = random
  }

  actor(piece: Piece): Actor {
    return this.performer(piece)
  }

  private performer(piece: Piece): Performer {
    return this.production.performer(this.cast.get(piece.id) ?? standIn(piece))
  }

  private pick<T>(pool: T[]): T {
    return pool[Math.floor(this.random() * pool.length)]!
  }

  opening(pos: Position, settings: BanterSettings): Scene | null {
    if (settings.frequency === 'off') return null
    if (settings.frequency === 'rare' && this.random() >= 0.4) return null
    const cast=ensemble(pos)
    const opening=(actor:CastMember)=>{
      const scripts=this.production.book.openings[pos.variant][actor.piece.role]??[]
      return pos.variant==='standard'?[...scripts,say(this.actor(actor.piece).sample)]:scripts
    }
    const pool=cast.filter(actor=>opening(actor).some(script=>!this.recent.last(script)))
    const actor=this.pick(pool.length?pool:cast)
    const choices=opening(actor)
    this.ply = 0
    return this.perform({ actor, scripts: choices, chance: 1 }, settings, true)
  }

  afterMove(before: Position, result: Played, ply: number, settings: BanterSettings, direction:Direction={}): Scene | null {
    const {draw,serial,character,ensembleTake}=direction
    // On undo, forget cues and line history from the discarded future.
    if (ply <= this.ply) {
      this.spoke = this.acted = -Infinity
      this.heard.clear()
      this.tags.clear()
      this.lastFrom.clear()
      this.lastCapture = undefined
      this.missed = undefined
    }
    this.ply = ply
    let prompt = this.choosePrompt(before, result, settings, direction)
    // Save special moves, forks and double checks for their own material.
    // Sometimes let the whole company motivate a line in an ordinary check.
    if (typeof ensembleTake==='string' && result.status.reason===ensembleTake && prompt.other) {
      // The last side's king holds the prop. Its counterpart answers,
      // even when the move itself came from a different piece.
      prompt={...prompt,actor:prompt.other,other:prompt.actor,situation:undefined,
        scripts:tied(ensembleTake).scripts,chorus:true}
    } else if (typeof ensembleTake==='number' && (prompt.situation==='check'||prompt.situation==='mate')) {
      const {scripts}=company(ensembleTake,prompt.situation==='mate')
      if(scripts.some(s=>!this.heard.has(s.line)&&!(s.reply&&this.heard.has(s.reply)))) {
        prompt={...prompt,situation:undefined,scripts,chorus:true}
      }
    }
    if (serial && !prompt.stunt && !prompt.flirt && !result.status.over) {
      const { moment } = latest(serial)
      const line = dialogue(serial.id,moment)
      const start = moment === 'setup'
      const member = serial.actor
      const waiting = moment==='middle' && member.id!==result.piece.id
      const square = result.captured?.id === member.id ? result.move.capture! :
        result.position.board.findIndex(p=>p?.id===member.id)
      // Use a quiet entrance. Castling, rivalries, the last rank and a
      // promised callback all get priority over starting another anecdote.
      if (line && square>=0 && (!(start||waiting) || (!prompt.situation && prompt.chance<=.26))) {
        prompt = {actor:{piece:member,square}, scripts:[say(line[1])], serial,
          routine:start?prompt.routine:undefined, chance:start?.25:waiting?.56:1}
      }
    }
    // Reserve these for an ordinary lull. A gesture, problem on the board,
    // rival or chapter which has already begun takes precedence.
    if (character && !prompt.stunt && !prompt.flirt && !prompt.situation &&
        !result.status.check && !result.status.over && !result.captured &&
        !result.move.promotion && !result.move.drop && !result.move.castle &&
        (prompt.serial ? character.returning && latest(prompt.serial).moment === 'setup' : prompt.chance <= .26)) {
      const [piece,friend] = character.cast
      const square = result.position.board.findIndex(p=>p?.id===piece.id)
      const near = result.position.board.findIndex(p=>p?.id===friend.id)
      if (square >= 0 && (character.returning || near >= 0)) {
        const [first,reply,tag] = partFor(character.name,character.era)
        if(character.returning||!this.recent.last({line:first[1],reply:reply[1]})){
          prompt = character.returning ?
            {actor:{piece,square}, scripts:[say(tag[1])], character, chance:.79} :
            {actor:{piece,square}, other:{piece:friend,square:near}, scripts:[say(first[1],reply[1])], character,
              routine:prompt.routine, chance:.34}
        }
      }
    }
    const stunt = prompt.stunt
    if (stunt && stunt.kind !== 'rude') {
      const variant = draw?.(stunt.kind)
      if (variant) {
        stunt.variant = variant
        // These tricks already have their own lines and a separate ending.
        prompt.situation = undefined
        prompt.scripts = gagLines(stunt.kind, variant, this.era)
      }
    }
    const scene = this.perform(prompt, settings, result.status.over)
    if (scene?.stunt?.kind === 'slap') {
      this.missed = { pair: [scene.stunt.actor.id, scene.stunt.target.id], ply }
    }
    this.lastCapture = result.captured ? result.piece.id : undefined
    if (result.captured) {
      if (this.missed?.pair.includes(result.captured.id)) this.missed = undefined
      this.tags.delete(result.captured.id)
      this.lastFrom.delete(result.captured.id)
    }
    const { move, piece } = result
    if (move.from !== null) this.lastFrom.set(piece.id, move.from)
    if (move.castle) this.lastFrom.delete(before.board[move.rookFrom!]!.id)
    if (move.promotion) this.tags.delete(piece.id)
    return scene
  }

  private personal(actor: Piece, partner: Piece) {
    if (actor.promoted || partner.promoted) return
    const script = this.production.conversation(this.actor(actor).name, this.actor(partner).name)
    if (script && !this.heard.has(script.line) && !this.recent.last(script) && this.random() >= 0.35) return script
  }

  private perform(prompt: Prompt, settings: BanterSettings, finale: boolean): Scene | null {
    const { frequency, language } = settings
    const { stunt, flirt, actor, other, scripts, chance } = prompt
    const scene: Scene = { lines: [] }

    // Visual bits still work during a dialogue cooldown and when muted.
    if (stunt) scene.stunt = stunt
    if (flirt) scene.flirt = true
    if (stunt || flirt) this.acted = this.ply
    const silent = stunt || flirt ? scene : null
    if (frequency === 'off') return silent
    if (!finale && (this.ply - this.spoke < spacing[frequency] ||
        this.random() >= chance * volume[frequency])) return silent

    const exchange = prompt.situation && other ? shortScripts[prompt.situation] : undefined
    // Keep the entrance and exit of every repertoire in place. The same
    // draw and rating filters govern all the new material.
    const pool = exchange && prompt.fixedRow !== undefined ? exchange.slice(prompt.fixedRow,prompt.fixedRow+1) :
      exchange ? [...scripts.slice(0,1), ...exchange, ...scripts.slice(1)] : scripts
    const playable = (script:Script) =>
      (!script.language || language) && (!script.cheeky || settings.cheeky) &&
      (other || (script.lead === 'actor' && !script.reply)) &&
      !this.heard.has(script.line) && !(script.reply && this.heard.has(script.reply))
    // Apply the audience's rating and the current game's repetition
    // filters first. A fixed callback stays available even on a rematch.
    const [allowed,asides]=this.recent.prefer(pool.filter(playable),settings.antics?
      (prompt.duet??moveAsides(actor.piece.role,prompt.routine,this.era)).filter(playable):[])
    if(!allowed.length&&!asides.length)return silent

    // A new story and the visual joke compete for the same speaking
    // slot. A story already in progress keeps the floor. One draw still
    // chooses the line, even if only one of these pools can play.
    let script:Script
    if(!asides.length)script=this.pick(allowed)
    else if(!allowed.length)script=this.pick(asides)
    else {
      const roll=this.random()
      if(prompt.serial||prompt.character){
        // Keep seven of eight new openings. Both come with a single setup.
        script=roll<7/8?allowed[0]:asides[Math.floor((8*roll-7)*asides.length)]
      }else{
        script=roll<2/3?asides[Math.floor(1.5*roll*asides.length)]:
          allowed[Math.floor((3*roll-2)*allowed.length)]
      }
    }
    const aside=asides.includes(script)
    const row = exchange?.indexOf(script) ?? -1
    if (row >= 0 && prompt.situation && other) {
      scene.exchange = { key: prompt.situation, row, cast: [actor.piece,other.piece] }
    }
    if (prompt.chorus) scene.chorus = true
    if (!aside && prompt.serial) scene.serial = prompt.serial
    if (!aside && prompt.character) scene.personal = prompt.character
    if (script.language) scene.language = true
    if (script.cheeky) scene.cheeky = true
    const [first, second] = script.lead === 'actor' ? [actor, other] : [other!, actor]
    scene.lines.push({ speaker: first.piece, square: first.square, text: script.line })
    if (script.reply && second) {
      scene.lines.push({ speaker: second.piece, square: second.square, text: script.reply })
    }

    this.spoke = this.ply
    // The board may still decline a line or interrupt the move. Chapters
    // have their own history of accepted lines. Reserve this speaking slot
    // but leave the same chapter eligible the next time its actor moves.
    // A courier who found the stage occupied can finish the same joke
    // on their next visit. Only a recorded return closes that episode.
    if (scene.serial || scene.personal || prompt.fixedRow!==undefined) return scene
    for (const line of scene.lines) {
      this.heard.add(line.text)
      this.tags.delete(line.speaker.id)
    }
    if (script.callback) this.tags.set(first.piece.id, { text: script.callback, ply: this.ply })
    return scene
  }

  private choosePrompt(before: Position, result: Played, settings: BanterSettings, direction:Direction): Prompt {
    const {encore,interlude,previous,delivery,routine}=direction
    const { book, captures, flirt } = this.production
    const { position, move, status, captured } = result
    const piece = position.board[move.to]!
    const actor = { piece, square: move.to }
    const { role } = piece
    const royal = (ours:boolean) => {
      const square = kingSquare(position,ours ? piece.color : position.turn)
      return {piece:position.board[square]!,square}
    }

    if (delivery && delivery.key!=='deliver' && move.drop && !status.over) {
      const {key:situation,row:fixedRow}=delivery
      const chance=fixedRow!==undefined||situation==='crownBack' ? .95 : status.check ? .68 : .75
      return { actor, other: royal(!status.check), scripts: [], chance, situation, fixedRow }
    }

    if (status.over || status.check) {
      const king = royal(false)
      if (status.reason === 'checkmate') {
        const scripts = [...book.mate, ...book.curtains[role], other(this.performer(king.piece).exits)]
        return { actor, other: king, scripts, chance: 1, situation: 'mate' }
      }
      if (status.reason) return { actor: king, other: royal(true), scripts: book.draw[status.reason], chance: 1,
        situation: status.reason === 'threefold' ? 'repetition' : 'draw' }
      if (!captured && !move.castle && !move.drop && !move.promotion) {
        const revealed = ensemble(position).find(p => p.piece.color === piece.color &&
          p.piece.id !== piece.id && attacks(position.board, p.square, p.piece.role, piece.color, king.square))
        if (revealed) {
          const both = attacks(position.board, move.to, role, piece.color, king.square)
          return { actor: revealed, other: king, scripts: both ? book.doubleCheck : book.uncovered, chance: 0.9 }
        }
        const fork = role === 'n' && ensemble(position).some(p => p.piece.color !== piece.color &&
          p.piece.role !== 'k' && attacks(position.board,move.to,role,piece.color,p.square))
        return { actor, other: king, scripts: [...book.alarm, ...book.threats[role]], chance: 0.6,
          situation: fork ? 'fork' : 'check' }
      }
    }

    if (move.castle) {
      const rook = { piece: before.board[move.rookFrom!]!, square: move.rookTo! }
      const scripts = move.from === move.to ? book.standingKing
        : move.rookFrom === move.rookTo ? book.standingRook
        : position.variant === 'chess960' ? book.shuffledCastle : book.castle
      return { actor, other: rook, scripts, chance: 0.9,
        situation: position.variant === 'chess960' ? 'shuffle' : 'castle' }
    }

    if (move.promotion && role !== 'k' && role !== 'p') {
      return { actor, other: royal(true), scripts: book.promotion[role], chance: 1, situation: 'promotion' }
    }

    if (captured && captured.role !== 'k') {
      const target = { piece: captured, square: move.capture ?? move.to }
      if (move.capture !== move.to) {
        return { actor, other: target, scripts: book.enPassant, chance: 1, situation: 'pass' }
      }
      if (interlude && !move.promotion) {
        return { actor, other: target, scripts: captureDialogue[role+captured.role], chance: 0.82 }
      }
      if (settings.antics && settings.cheeky && this.ply - this.acted >= 2 &&
        ((role === 'n' && captured.role === 'q') || (role === 'q' && captured.role === 'n')) &&
        this.random() < (encore ? 0.35 : 0.85)) {
        return { actor, other: target, scripts: flirt[role], chance: 0.95, flirt: true }
      }
      if (this.missed && this.ply - this.missed.ply <= 12 && this.missed.pair.includes(captured.id)) {
        const pair = this.missed.pair
        const buddy = ensemble(position).find(p => p.piece.role === 'p' && pair.includes(p.piece.id))
        if (buddy?.piece.id === piece.id) {
          return { actor, other: target, scripts: book.rematch, chance: 1 }
        }
        if (buddy) return { actor, other: buddy, scripts: book.interrupted, chance: 0.92 }
      }
      if (encore) return { actor, other: target, scripts: encoreScripts[role][captured.role], chance: 0.69 }
      const rivalry = this.personal(piece, captured)
      if (rivalry) return { actor, other: target, scripts: [rivalry], chance: 0.8 }
      const scripts = [...captures[role][captured.role]]
      if (this.lastCapture === captured.id) scripts.push(...book.recapture)
      if (position.variant === 'bughouse') scripts.push(...book.transfer)
      if (!piece.promoted) scripts.push(say(this.performer(piece).takes))
      if (!captured.promoted) scripts.push(other(this.performer(captured).exits))
      const chance = captured.role === 'q' || status.check ? 0.85 : 0.48
      const duet=direction.actedCapture&&!move.promotion?pairReadings(role+captured.role,this.era):undefined
      return { actor, other: target, scripts, chance, duet }
    }

    if (move.drop) return { actor, other: royal(true), scripts: book.drop[role], chance: 0.75, situation: 'deliver' }

    const business = this.sideBusiness(actor, position, settings)
    // Slaps, impressions and personal rivalries have first refusal. A pair
    // of blocked pawns can also notice that they just made mirror moves.
    if (business && business.situation !== 'near') return business
    const tag = this.tags.get(piece.id)
    const callback = tag && this.ply - tag.ply <= 16 && !business ? tag.text : undefined
    if(!callback&&settings.frequency!=='off'){
      const pair=clubPair(before,result,previous,square=>{
        const who=position.board[square]!
        const home=this.homes.get(who.id)
        return home?.square===square&&!this.lastFrom.has(who.id)
          &&home.king===position.board[kingSquare(position,'w')]!.id
      })
      if(pair&&(!business||pair.situation==='mirror')&&this.random()<.79){
        const member=(square:Square)=>({square,piece:position.board[square]!})
        return {actor:member(pair.actor),other:member(pair.other),scripts:[],chance:.43,situation:pair.situation}
      }
    }
    if (business) return business

    if (role === 'p' && move.from !== null) {
      if ((move.to >> 3) === (piece.color === 'w' ? 6 : 1)) {
        return { actor, other: royal(false), scripts: book.atTheGate, chance: 0.72, situation: 'race' }
      }
      if (Math.abs(move.from - move.to) === 16 && this.random() < 0.45) {
        return { actor, scripts: book.earlyStride, routine, chance: 0.26 }
      }
    }

    if (callback) return { actor, scripts: [say(callback)], chance: 0.95 }

    const retracing = this.lastFrom.get(piece.id) === move.to
    if (move.from !== null && role !== 'k' && role !== 'p') {
      // A courier arriving on board B has no home square there. Home means
      // this actor's own square on its own board, including shuffled starts.
      const start = this.homes.get(piece.id)
      const home = !piece.promoted && start?.square === move.to &&
        (position.variant !== 'bughouse' || start.king === position.board[kingSquare(position,'w')]!.id)
      const backing = ((move.to >> 3) - (move.from >> 3)) * (piece.color === 'w' ? 1 : -1) < 0
      if (home || backing) return {
        actor, other: royal(true), scripts: retracing ? book.returns[role] : book.moves[role],
        chance: home || retracing ? 0.48 : 0.23, situation: home ? 'home' : 'reversal',
      }
    }
    if (retracing && book.returns[role].length) {
      return { actor, scripts: book.returns[role], chance: 0.48 }
    }
    const scripts = [...book.moves[role]]
    if (!piece.promoted) {
      const profile = this.performer(piece)
      scripts.push(say(profile.move), say(profile.sample))
    }
    return { actor, scripts, chance: 0.15, routine }
  }

  private sideBusiness(mover: CastMember, position: Position, settings: BanterSettings): Prompt | null {
    const { book } = this.production
    const { piece, square } = mover
    const canAct = settings.antics && this.ply - this.acted >= 4

    if (piece.role === 'p') {
      const adjacent = ensemble(position).filter(pawn =>
        pawn.piece.color !== piece.color && pawn.piece.role === 'p' &&
        distance(square, pawn.square) === 1)
      if (!adjacent.length) return null
      const partner = this.pick(adjacent)
      if (canAct && this.random() < 0.58) {
        const [actor, target] = this.random() < 0.5 ? [mover, partner] : [partner, mover]
        const stunt: Stunt = { kind: 'slap', actor: actor.piece, target: target.piece }
        return { actor, other: target, scripts: book.slap, chance: 0.85, stunt }
      }
      const rivalry = this.personal(piece, partner.piece)
      if (rivalry) return { actor: mover, other: partner, scripts: [rivalry], chance: 0.65 }
      const blocked = partner.square - square === (piece.color === 'w' ? 8 : -8)
      const scripts = blocked ? [...book.blocked, ...book.standoff] : book.standoff
      return { actor: mover, other: partner, scripts, chance: 0.46, situation: 'near' }
    }

    if (piece.role === 'q' && canAct && this.random() < 0.48) {
      const onlookers = ensemble(position).filter(pawn =>
        pawn.piece.role === 'p' && pawn.piece.color === piece.color && distance(square, pawn.square) <= 2)
      // Give the closest colleague the part. If the next square is empty,
      // let a pawn two squares away heckle across a clear file, rank or diagonal.
      const nearby = onlookers.filter(pawn => distance(square, pawn.square) === 1)
      const visible = nearby.length ? nearby : onlookers.filter(pawn =>
        attacks(position.board, square, 'q', piece.color, pawn.square))
      if (!visible.length) return null
      const actor = this.pick(visible)
      const rude = settings.cheeky && this.random() < 0.55
      const stunt: Stunt = { kind: rude ? 'rude' : 'mock', actor: actor.piece, target: piece }
      return { actor, other: mover, scripts: rude ? book.rude : book.mock, chance: 0.88, stunt,
        situation: rude ? 'rude' : 'mock' }
    }
    return null
  }
}
