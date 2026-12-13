import {random} from '../../work/choreography/motion'
import {Director,type Scene} from '../../work/writers-room'
import {RecentLines} from '../../work/writers-room/recent'
import {proposeDelivery} from './couriers'
import {proposePersonal} from './personal'
import {proposeChapter,stageStoryMove} from './serial'
import {nextGag,reactionFor} from './reactions'
import {record} from './remarks'
import type {Match,Turn} from './match'
import type {Options} from './options'

/** In a room two audiences can be watching the same board at very
 * different speeds. Each move starts a fresh draw from its shared seed.
 * No words, preferences or photos cross the connection. */
export class BoardDirector extends Director {
  private cue?:(seed:number)=>void
  readonly greeting?:Scene|null
  private readonly past?:RecentLines

  constructor(match:Match,options:Options,recent:RecentLines){
    // This range is separate from the channels that choreograph the body.
    const first=4096
    let seed=options.index+1024*match.view+2048*(options.round??0),channel=first
    const past=match.online?undefined:recent
    super(match.initial,match.online?()=>random(seed,channel++):undefined,options.style,past)
    this.past=past
    if(match.online){
      this.cue=next=>{seed=next;channel=first}
      // Reserve the same slot even if one browser skips the greeting.
      this.greeting=this.opening(match.initial[match.view],options)
    }
  }

  stage(match:Match,turn:Turn,options:Options){
    const {turns}=match
    const here=match.moves(turn.board)
    const acted=options.speed!=='reduced'&&options.antics
    const at=match.local?turns.length:here.length
    this.cue?.(turn.seed)
    const scene=this.afterMove(turn.before,turn.result,at,options,{
      encore:acted&&turn.encore,
      draw:kind=>nextGag(turns,kind,turn.seed),
      interlude:turn.interlude,
      serial:proposeChapter(turns,turn,options,this.past),
      previous:here.at(-2)?.result.move,
      character:proposePersonal(turns,turn,options,options.style,p=>this.actor(p)),
      delivery:proposeDelivery(turns,turn,options),
      ensembleTake:acted?(turn.tie??((turn.seed>>>8)%3!==2?turn.ensemble:undefined)):undefined,
      routine:acted?turn.routine:undefined,
      actedCapture:acted&&!!turn.result.captured,
    })
    turn.scene=scene
    if(acted)stageStoryMove(turn)
    return {scene,at,acted}
  }

  /** Rebuild in score order, before the next turn chooses a routine or
   * callback. The small partner board doesn't narrate private dialogue. */
  restore(match:Match,turn:Turn,options:Options){
    if(turn.board===match.view)this.stage(match,turn,options)
    this.settle(match,turn,options)
  }

  // Applying local settings during a move can retire its animation before
  // the landing callback. Keep the accepted lines under the old settings.
  settle(match:Match,turn:Turn,options:Options){
    if(turn.board===match.view&&!turn.remarks){
      const at=match.moves(turn.board).length
      turn.remarks=turn.scene?record(turn.scene,at,p=>this.actor(p)):[]
    }
    if(options.antics&&options.speed!=='reduced')turn.reaction=reactionFor(turn,turn.scene)
  }
}
