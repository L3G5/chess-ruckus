import { Group, Matrix4, Mesh, type Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Pose } from '../choreography/model'
import { clamp } from '../choreography/motion'
import { finales } from '../ru-finales'
import { Performer } from '../ru-sketch-props/marks-frame'
import { note, shears, throne, rose } from './royal'
import { strap, homework, egg, fork, parcel } from './specials'
import { hat, glasses, pie, silk, phone } from './kings'

// The bows fasten to the costume, independent of any subsequent head turn.
class Finalist extends Performer {
  readonly torso=new Matrix4()
  set(origin:Vector3,actor:Figure,style:SetStyle){
    super.set(origin,actor,style)
    this.torso.copy(actor.head.parent!.matrixWorld)
    this.torso.elements[12]-=origin.x
    this.torso.elements[13]-=origin.y
    this.torso.elements[14]-=origin.z
  }
}

export type Build = (root:Group)=>(time:number,a:Finalist,b:Finalist)=>void
type Duo<T> = readonly [T,T]
type Routine = {root:Group,draw:ReturnType<Build>}
const makers:Partial<Record<typeof finales[number]['id'],Build>>={
  'mate-p':note,'mate-b':shears,'mate-r':throne,'mate-q':rose,
  smother:strap,scholar:homework,fool:egg,double:fork,rush:parcel,
  quiet:hat,repeat:glasses,fifty:pie,bare:silk,resign:phone,
}
const shows=new Map(finales.map(s=>[String(s.id),{build:makers[s.id],length:s.lines.length}]))

/** Place root at the stage centre. Both actors face the audience, so +1
 * points towards the centre for the left actor and away for the right. */
export class FinaleProps {
  readonly root=new Group()
  private marks=[new Finalist(1),new Finalist(1)]
  private cache=new Map<string,Routine>()
  private current?:Routine

  clear(){
    if(this.current)this.current.root.visible=false
    this.current=undefined
  }

  update(id:string,line:number,t:number,cast:Duo<Figure>,poses:Duo<Pose>,style:SetStyle){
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
    for(const i of [0,1])this.marks[i].set(origin,cast[i],style)
    routine.draw(line+(Number.isFinite(t)?clamp(t):0),this.marks[0],this.marks[1])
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
