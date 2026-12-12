import { Group, Mesh } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Pose } from '../choreography/model'
import { clamp } from '../choreography/motion'
import { Performer } from '../ru-sketch-props/marks-frame'
import { trios } from '../ru-trios'
import { compartment, witness } from './platform'
import { portrait, textbook, cough } from './hands'
import { promotion, pony, mirror } from './student'

type Trio<T> = readonly [T,T,T]
type Draw = (time:number,a:Performer,b:Performer,c:Performer)=>void
export type Build = (root:Group)=>Draw
type Routine = {root:Group,draw:Draw}
const makers:Partial<Record<typeof trios[number]['id'],Build>>={
  compartment,textbook,witness,portrait,promotion,pony,cough,mirror,
}
const shows=new Map(trios.map(s=>[String(s.id),{build:makers[s.id],length:s.lines.length}]))

/** The scene origin stays on the board at (0,0), even when all three actors
 * move. In each grip, inside is +X and outside is -X before the actor turns. */
export class TrioProps {
  readonly root=new Group()
  private marks=[new Performer(1),new Performer(1),new Performer(1)]
  private cache=new Map<string,Routine>()
  private current?:Routine

  clear(){
    if(this.current)this.current.root.visible=false
    this.current=undefined
  }

  update(id:string,line:number,t:number,cast:Trio<Figure>,poses:Trio<Pose>,style:SetStyle){
    this.clear()
    const show=shows.get(id)
    if(!show?.build||!Number.isInteger(line)||line<0||line>=show.length)return
    let routine=this.cache.get(id)
    if(!routine){
      const root=new Group()
      root.name=id
      routine={root,draw:show.build(root)}
      this.cache.set(id,routine)
      this.root.add(root)
    }
    for(const f of cast)f.root.updateWorldMatrix(true,true)
    const origin=this.root.position
    origin.y=cast[0].root.matrixWorld.elements[13]-poses[0].lift
    for(let i=0;i<3;i++)this.marks[i].set(origin,cast[i],style)
    const [a,b,c]=this.marks
    routine.draw(line+(Number.isFinite(t)?clamp(t):0),a,b,c)
    routine.root.visible=true
    this.current=routine
  }

  dispose(){
    this.clear()
    this.root.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose()})
    this.cache.clear()
    this.root.clear()
  }
}
