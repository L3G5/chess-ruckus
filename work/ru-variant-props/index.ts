import { Group, Matrix4, Mesh, type Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Pose } from '../choreography/model'
import { clamp } from '../choreography/motion'
import { Performer } from '../ru-sketch-props/marks-frame'
import { specials } from '../ru-variants'
import { bonnet, pail } from './headwear'
import { paper, trousers } from './postcards'
import { glass, flower, toys } from './house'
import { cloak, dust, whiskers } from './business'

class Actor extends Performer{
  readonly torso=new Matrix4()
  set(origin:Vector3,actor:Figure,style:SetStyle){
    super.set(origin,actor,style)
    this.torso.copy(actor.head.parent!.matrixWorld)
    const e=this.torso.elements
    e[12]-=origin.x
    e[13]-=origin.y
    e[14]-=origin.z
  }
}

export type Build=(root:Group)=>(time:number,a:Actor,b:Actor)=>void
type Duo<T> = readonly [T,T]
type Routine = {root:Group,draw:ReturnType<Build>}
const makers:Partial<Record<typeof specials[number]['id'],Build>>={
  'postcard-pawn':bonnet,'postcard-knight':pail,'postcard-bishop':paper,'postcard-again':trousers,
  'house-king':glass,'house-rook':flower,'house-swap':toys,
  'house-across':cloak,'house-long':dust,'house-standard':whiskers,
}
const shows=new Map(specials.map(s=>[String(s.id),{build:makers[s.id],length:s.lines.length}]))

/** Both actors face the audience, so A's inside glove and B's outside glove
 * meet in the middle. Attach root at center(27) and sample after arrange(). */
export class VariantProps {
  readonly root=new Group()
  private marks=[new Actor(1),new Actor(1)]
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
