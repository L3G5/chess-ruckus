import { moveDuration, type MoveSpec } from '../../work/choreography'
import type { Scene } from '../../work/writers-room'
import { ru } from '../i18n'
import type { Options } from './options'
import type { Turn } from './match'

export type TakeTiming={duration:number,opening:number,reply:number}

/** The victim can answer while still in frame. Both languages use the
 * longer reading so a switch between them never moves the contact point. */
export function takeTiming(spec:MoveSpec,lines:readonly {text:string}[]):TakeTiming|undefined{
  if(lines.length!==2||!spec.captured||spec.special||!spec.slow||spec.reduced)return
  const letters=lines.map(({text})=>Math.max(ru(text).length,text.length))
  const first=Math.min(2170,Math.max(1450,530+letters[0]*41))
  // The spectacle starts with the approach and the reply comes on
  // contact. Let the exit and the audience's reading time overlap.
  const cue=.5
  const duration=Math.max(moveDuration(spec),Math.ceil(first/cue))
  const opening=Math.round(duration*cue)
  const reply=Math.max(duration-opening+635,1170+letters[1]*43)
  return {duration,opening,reply}
}

export function liveTake(turn:Turn,spec:MoveSpec,scene:Scene|null,options:Options){
  const {captured,piece,status}=turn.result
  // A checking capture still gets its two voices before the group
  // reaction on landing. Keep terminal lines for the curtain call.
  if(!captured||!scene||status.over||scene.serial||scene.exchange||scene.stunt||
    !options.antics||options.frequency==='off'||options.speed!=='normal'||!options.slowCaptures||
    options.variant==='bughouse'&&options.players==='online')return
  const actors=new Set(scene.lines.map(l=>l.speaker.id))
  if(!actors.has(captured.id)||!actors.has(piece.id))return
  return takeTiming(spec,scene.lines)
}
