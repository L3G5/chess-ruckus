import { serialPose, SerialProps } from '../../work/ru-serial-acting'
import { personalPose } from '../../work/ru-personal-acting'
import { scorePersonal } from '../../work/ru-personal-foley'
import { personalSequence, type PersonalAct } from '../../work/russian-comedy/personal'
import { scoreSerial } from '../../work/ru-serial-foley'
import { Score, scoreCue, excerpt } from '../../work/foley/score'
import { excerptFor, posters, serialSequence, type Run } from '../../work/russian-comedy/serials'
import { sketchPose } from '../../work/ru-acting'
import { livePose } from '../../work/ru-live-acting'
import { SketchProps } from '../../work/ru-sketch-props'
import { variantPose } from '../../work/ru-variant-acting'
import { VariantProps } from '../../work/ru-variant-props'
import { scoreVariant } from '../../work/ru-variant-foley'
import { variantSequence, variantStills } from '../../work/russian-comedy/variants'
import { finalePose, finaleOffset } from '../../work/ru-finale-acting'
import { FinaleProps } from '../../work/ru-finale-props'
import { scoreFinale } from '../../work/ru-finale-foley'
import { finaleSequence, finaleStills } from '../../work/russian-comedy/finales'
import { trioPose, trioOffset } from '../../work/ru-trio-acting'
import { TrioProps } from '../../work/ru-trio-props'
import { scoreTrio } from '../../work/ru-trio-foley'
import { trioSequence, trioStills, type Seat } from '../../work/russian-comedy/trios'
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
  if(sequence.specialPlay)return atLine(sequence,variantStills[sequence.specialPlay])
  if(sequence.finale)return atLine(sequence,finaleStills[sequence.finale])
  if(sequence.trio)return atLine(sequence,trioStills[sequence.trio])
  if(sequence.serial){
    const pose=posters[sequence.serial.id]
    const slot=Math.floor(pose)
    // A recorded story may still be waiting for its middle or ending.
    return atLine(sequence,sequence.serial.steps[slot]?.moment===['setup','middle','move'][slot]?pose:.46)
  }
  return atLine(sequence,sequence.sketch?stills[sequence.sketch]:.54)
}

export function sequenceFor(clip:Clip,options:Options,index:number,recorded?:Run,seed=index,played?:PersonalAct):Sequence|undefined{
  if(clip.personal)return personalSequence(clip.personal,played?.era??options.style,!played||played.returning)
  if(clip.specialPlay)return variantSequence(clip.specialPlay)
  if(clip.finale)return finaleSequence(clip.finale)
  if(clip.trio)return trioSequence(clip.trio)
  if(clip.serial)return serialSequence(recorded?.id===clip.serial?recorded:excerptFor(clip.serial,seed,index))
  if(clip.sketch)return sketchSequence(clip.sketch)
  if(!clip.table)return
  const allowed=scriptsFor(clip,options)
  const row=shortScripts[clip.table].indexOf(allowed[(index>>>0)%allowed.length])
  if(row>=0)return liveSequence(clip.table,row)
}

type Voice={name:string,role:Role}
type Cast=readonly [Voice,Voice,Voice?]
export function storySound(s:Sequence,seed:number,cast:Cast,voices:boolean){
  if(s.trio){
    if(!cast[2])throw Error('Missing third performer for '+s.trio)
    return scoreTrio(s.trio,seed,s.beats,[cast[0],cast[1],cast[2]],s.duration,voices)
  }
  if(s.personal){
    const {name,era}=s.personal
    const all=personalSequence(name,era)
    const score=scorePersonal(name,era,seed,all.beats,[cast[0],cast[1]],all.duration,voices)
    return s.beats.length<3?excerpt(score,0,s.duration):score
  }
  if(s.serial){
    const score=new Score(seed,s.duration/1000,voices)
    const add=(part:Score,start:number,gain=1)=>{
      for(const hit of part.hits)score.hits.push({...hit,at:hit.at+start/1000,gain:hit.gain*gain})
    }
    for(const [line,step] of s.serial.steps.entries()){
      const beat=s.beats[line]
      if(step.moment==='check')add(scoreCue('check','k',step.seed,false,voices),beat.start,.72)
      add(scoreSerial(s.serial.id,step.moment,step.seed,cast[0],beat.duration,voices),beat.start)
    }
    score.hits.sort((a,b)=>a.at-b.at)
    return score
  }
  const pair=[cast[0],cast[1]] as const
  if(s.specialPlay)return scoreVariant(s.specialPlay,seed,s.beats,pair,s.duration,voices)
  if(s.finale)return scoreFinale(s.finale,seed,s.beats,pair,s.duration,voices)
  return s.sketch?scoreSketch(s.sketch,seed,s.beats,pair,s.duration,voices):
    scoreLive(s.table!,s.row,seed,s.beats,pair,s.duration,voices)
}

/** A prop may follow both hands. Pose the full cast, attach the objects,
 * then render once. Everything derives from a single seekable clock. */
export class StoryStage {
  private props=new SketchProps()
  private solo=new SerialProps()
  private trio=new TrioProps()
  private finale=new FinaleProps()
  private special=new VariantProps()
  constructor(private stage:Stage){
    this.trio.root.position.copy(center(27))
    this.finale.root.position.copy(center(27))
    this.special.root.position.copy(center(27))
    stage.storyProps.add(this.props.root,this.solo.root,this.trio.root,this.finale.root,this.special.root)
  }
  clear(){this.props.clear();this.solo.clear();this.trio.clear();this.finale.clear();this.special.clear()}
  draw(s:Sequence,seed:number,clock:number){
    const {stage}=this
    const {line,t}=atBeat(s,clock)
    if(s.trio){
      const id=s.trio
      const cast:Figure[]=[]
      const sample=(seat:Seat)=>trioPose(id,seat,line,t,seed)
      const poses=[sample(0),sample(1),sample(2)] as const
      const actors=stage.arrange(0,(model,square)=>{
        const seat=((square&7)-2) as Seat
        const [x,z]=trioOffset(id,seat,line,t,seed)
        const at=center(27)
        at.x+=(seat-1)*1.14+x
        at.z+=z
        cast[seat]=model
        return {pose:poses[seat],at,bearing:0,reveal:1}
      })
      if(cast[0]&&cast[1]&&cast[2])this.trio.update(id,line,t,[cast[0],cast[1],cast[2]],poses,stage.style)
      stage.renderArranged(actors,true)
      return
    }
    const id=s.specialPlay??s.finale
    if(id){
      const pose=s.specialPlay?variantPose:finalePose
      const props=s.specialPlay?this.special:this.finale
      const cast:Figure[]=[]
      const poses=[pose(id,0,line,t,seed),pose(id,1,line,t,seed)] as const
      const actors=stage.arrange(0,(model,square)=>{
        const seat=square===27?0:1
        const [x,z]=s.finale?finaleOffset(s.finale,seat,line,t,seed):[0,0]
        const at=center(27)
        at.x+=(seat?.57:-.57)+x
        at.z+=z
        cast[seat]=model
        return {pose:poses[seat],at,bearing:0,reveal:1}
      })
      if(cast[0]&&cast[1])props.update(id,line,t,[cast[0],cast[1]],poses,stage.style)
      stage.renderArranged(actors,true)
      return
    }
    if(s.serial){
      const {id,steps}=s.serial
      const beat=steps[line]
      const pose=serialPose(id,beat.moment,t,beat.seed)
      const actors=stage.arrange(0,(_model,square)=>({pose,at:center(square),bearing:0,reveal:1}))
      const actor=stage.actors.values().next().value?.model
      if(actor)this.solo.update(id,beat.moment,t,actor,pose,stage.style)
      stage.renderArranged(actors,true)
      return
    }
    if(s.personal){
      const {name,era}=s.personal
      const actors=stage.arrange(0,(model,square)=>{
        const part=square===27?0:1,side=part?-1:1
        const pose=personalPose(name,era,model.piece.role,part,line as 0|1|2,t,side,seed)
        const at=center(square)
        at.x=-side*.57
        return {pose,at,bearing:side*Math.PI/2,reveal:1}
      })
      stage.renderArranged(actors,true)
      return
    }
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
    this.finale.root.removeFromParent()
    this.finale.dispose()
    this.special.root.removeFromParent()
    this.special.dispose()
    this.trio.root.removeFromParent()
    this.trio.dispose()
    this.solo.root.removeFromParent()
    this.solo.dispose()
    this.props.root.removeFromParent()
    this.props.dispose()
  }
}
