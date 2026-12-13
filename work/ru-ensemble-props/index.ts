import { Group, Mesh, type Scene } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import { PlayerMark, type Routine } from './marks'
import { train, water, school, photo } from './props'
import type { GroupTake } from '../russian-comedy/ties'
import { tieProps } from '../ru-tie-props'
import { pancake } from './pancake'

const makers = [train,water,school,photo,pancake] as const

/** One pair of principals carries the joke on a crowded board. This root
 * sits beside the figures, in stage coordinates, including during a seek. */
export class EnsembleProps {
  readonly root = new Group()
  private readonly actor = new PlayerMark()
  private readonly king = new PlayerMark()
  private readonly cache = new Map<GroupTake,{root:Group,draw:Routine}>()
  private current?:Group

  constructor(parent:Group|Scene) {
    this.root.name='Ensemble props'
    this.root.visible=false
    parent.add(this.root)
  }

  clear() {
    if(this.current)this.current.visible=false
    this.current=undefined
    this.root.visible=false
  }

  update(take:GroupTake,mate:boolean,seed:number,t:number,actor:Figure,king:Figure,yaw:number,style:SetStyle) {
    this.clear()
    if(!(t>0 && t<1))return
    const make=typeof take==='number'?makers[take]:Object.hasOwn(tieProps,take)?tieProps[take]:undefined
    if(!make)return
    let scene=this.cache.get(take)
    if(!scene) {
      const root=new Group()
      scene={root,draw:make(root)}
      this.cache.set(take,scene)
      this.root.add(root)
    }
    this.root.rotation.y=yaw
    this.actor.sample(actor,yaw,style)
    this.king.sample(king,yaw,style)
    scene.draw(this.actor,this.king,t,mate,seed)
    this.current=scene.root
    this.root.visible=this.current.visible=true
  }

  dispose() {
    this.clear()
    this.root.traverse(o=>{ if(o instanceof Mesh)o.geometry.dispose() })
    this.root.clear()
    this.root.removeFromParent()
    this.cache.clear()
  }
}
