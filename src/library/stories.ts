import { sketchPose } from '../../work/ru-acting'
import { livePose } from '../../work/ru-live-acting'
import { SketchProps } from '../../work/ru-sketch-props'
import { scoreSketch, scoreLive } from '../../work/ru-stage-foley'
import { atBeat, atLine, liveSequence, sketchSequence, shortScripts,
  type Sequence, type StoryId } from '../../work/russian-comedy/stories'
import type { Role } from '../../work/chess'
import type { Pose } from '../../work/choreography'
import type { Figure } from '../art/carved'
import { center, type Stage } from '../art/stage'
import type { Options } from '../game/options'
import { scriptsFor, type Clip } from './catalogue'

// The fractional part is progress through this line. Show an invitation to
// the joke, keeping the cake, statue and the finish of the dance for playback.
const stills:Record<StoryId,number>={
  'just-asking':.36,'office-hours':2.46,'solemn-oath':1.52,'quiet-hours':2.31,
  'summer-guest':1.47,'lights-out':2.46,'anybody-home':2.88,'to-let':1.44,
  'lower-bunk':.63,'curtain-call':2.86,'pay-talk':1.56,'moving-day':2.64,
  'after-dinner':2.54,'roof-leak':.57,'pastry-case':2.4,'pas-de-deux':1.72,
  'counting-pawns':2.36,'anonymous':1.48,fork:.5,'kitchen-duty':.58,monument:1.47,
  'screen-test':.43,farewell:3.93,'eye-test':1.37,'work-party':1.43,
  'market-day':3.24,'short-or-long':2.69,knitting:.55,
}

export function storyPoster(sequence:Sequence){
  return atLine(sequence,sequence.sketch?stills[sequence.sketch]:.54)
}

export function sequenceFor(clip:Clip,options:Options,index:number):Sequence|undefined{
  if(clip.sketch)return sketchSequence(clip.sketch)
  if(!clip.table)return
  const allowed=scriptsFor(clip,options)
  const row=shortScripts[clip.table].indexOf(allowed[(index>>>0)%allowed.length])
  if(row>=0)return liveSequence(clip.table,row)
}

type Cast=readonly [{name:string,role:Role},{name:string,role:Role}]
export function storySound(s:Sequence,seed:number,cast:Cast,voices:boolean){
  return s.sketch?scoreSketch(s.sketch,seed,s.beats,cast,s.duration,voices):
    scoreLive(s.table!,s.row,seed,s.beats,cast,s.duration,voices)
}

/** A prop may follow both hands. Pose the full cast, attach the objects,
 * then render once. Everything derives from a single seekable clock. */
export class StoryStage {
  private props=new SketchProps()
  constructor(private stage:Stage){
    stage.scene.add(this.props.root)
  }
  clear(){this.props.clear()}
  draw(s:Sequence,seed:number,clock:number){
    const {stage}=this
    const {line,t}=atBeat(s,clock)
    const cast:Figure[]=[]
    const sample=(i:0|1)=>s.sketch?sketchPose(s.sketch,i,line,t,i?-1:1,seed):
      livePose(s.table!,s.row,i,line as 0|1,t,i?-1:1,seed)
    const poses:[Pose,Pose]=[sample(0),sample(1)]
    const actors=stage.arrange(0,(model,square)=>{
      const part=(square&7)===3?0:1
      const side=part?-1:1
      const at=center(square)
      at.x=-side*.57
      cast[part]=model
      return {pose:poses[part],at,bearing:side*Math.PI/2,reveal:1}
    })
    if(s.sketch&&cast[0]&&cast[1])this.props.update(s.sketch,line,t,[cast[0],cast[1]],poses,stage.style)
    stage.renderArranged(actors,true)
  }
  dispose(){
    this.props.root.removeFromParent()
    this.props.dispose()
  }
}
