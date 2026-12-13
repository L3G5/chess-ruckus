import { Group, Mesh } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import { restPose, type Pose } from '../choreography/model'
import { accent, blink, finish, random, wave } from '../choreography/motion'
import { serials } from '../ru-serials'
import { Actor, Beat, type Builder, type Moment, type Section } from './stage'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'
import { kings } from './kings'

export type { Moment } from './stage'
const book:Section={...pawns,...knights,...bishops,...rooks,...queens,...kings}
const routines=new Map(serials.map(s=>[String(s.id),{role:s.role,routine:book[s.id]}]))

function lookup(id:string,moment:Moment){
  const story=routines.get(id)
  if(moment==='setup'||moment==='middle'||moment==='move'||moment==='take'
    ||moment===(story?.role==='k'?'check':'taken'))return story
}

export function serialPose(id:string,moment:Moment,t:number,seed:number):Pose {
  const p=restPose()
  const story=lookup(id,moment)
  if(!story?.routine || !(t>0&&t<1))return p
  const f=new Beat(t,moment)
  story.routine.act(p,f)
  const w=f.presence
  p.aim=w
  if(story.role==='n')p.faceFront=w
  p.stretch=1+(p.stretch-1+.012*wave(t,1.372,random(seed,1)))*w
  p.pitch*=w
  p.roll*=w
  p.yaw*=w
  p.headYaw=(p.headYaw+(random(seed,2)-.5)*.086)*w
  p.headPitch*=w
  p.headRoll=(p.headRoll+.027*wave(t,1.351,random(seed,3)))*w
  p.lift*=w
  blink(p,accent(t,.052,.103+.024*random(seed,4),.163))
  p.blink*=w
  if(w<.18)p.face='neutral'
  for(const h of [p.left,p.right]){
    h.x*=w
    h.y*=w
    h.z*=w
    h.roll*=w
    if(w<.09)h.gesture='fist'
  }
  return finish(p,story.role)
}

type ObjectAct={root:Group,draw:ReturnType<Builder>}

/** Attach alongside the posed actor. The root turns with its mark, including
 * on a reversed board, while objects on the floor ignore the actor's jump. */
export class SerialProps {
  readonly root=new Group()
  private actor=new Actor()
  private scenes=new Map<string,ObjectAct>()
  private active?:ObjectAct
  constructor(){this.root.matrixAutoUpdate=false}

  clear(){
    if(this.active)this.active.root.visible=false
    this.active=undefined
  }

  update(id:string,moment:Moment,t:number,actor:Figure,pose:Pose,style:SetStyle){
    this.clear()
    const show=lookup(id,moment)
    if(!show?.routine || !(t>.054&&t<.953))return
    const beat=new Beat(t,moment)
    if(beat.visible<=.005)return
    let entry=this.scenes.get(id)
    if(!entry){
      const root=new Group()
      root.name=id
      this.root.add(root)
      entry={root,draw:show.routine.build(root)}
      this.scenes.set(id,entry)
    }
    this.actor.set(this.root,actor,pose,style)
    entry.draw(this.actor,beat)
    this.active=entry
    entry.root.visible=true
  }

  dispose(){
    this.clear()
    this.root.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose()})
    this.root.clear()
    this.scenes.clear()
  }
}
