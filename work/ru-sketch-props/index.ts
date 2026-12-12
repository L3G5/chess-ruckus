import { Group, Mesh, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Pose } from '../choreography/model'
import { clamp } from '../choreography/motion'
import { anecdotes } from '../anekdot'
import { Performer, type Build, type Book } from './marks-frame'
import { rhythm } from './rhythm'
import { carry } from './carry'
import { household } from './household'
import { arrivals } from './arrivals'
import { theatre } from './theatre'
import { chores } from './chores'

const book:Book = {...rhythm,...carry,...household,...arrivals,...theatre,...chores}
const running = new Map(anecdotes.map(s=>[String(s.id),{build:book[s.id],lines:s.lines.length}]))
type Routine={root:Group,run:ReturnType<Build>}

/** One small scene graph per visited sketch. It owns only its geometry.
 * Pose the two actors first. This sampler refreshes their world matrices. */
export class SketchProps {
  readonly root = new Group()
  private actors=[new Performer(1),new Performer(-1)] as const
  private scenes=new Map<string,Routine>()
  private active?:Routine
  private other=new Vector3()

  clear(){
    if(this.active) this.active.root.visible=false
    this.active=undefined
  }

  update(id:string,line:number,t:number,cast:[Figure,Figure],poses:[Pose,Pose],style:SetStyle){
    this.clear()
    const show=running.get(id)
    if(!show?.build||!Number.isInteger(line)||line<0||line>=show.lines)return
    let routine=this.scenes.get(id)
    if(!routine){
      const root=new Group()
      root.name=id
      this.root.add(root)
      routine={root,run:show.build(root)}
      this.scenes.set(id,routine)
    }

    for(const actor of cast)actor.root.updateWorldMatrix(true,true)
    const origin=this.root.position
    origin.setFromMatrixPosition(cast[0].root.matrixWorld)
    this.other.setFromMatrixPosition(cast[1].root.matrixWorld)
    origin.y-=poses[0].lift
    this.other.y-=poses[1].lift
    origin.lerp(this.other,.5)
    const [a,b]=this.actors
    a.set(origin,cast[0],style)
    b.set(origin,cast[1],style)
    routine.run(line+(Number.isFinite(t)?clamp(t):0),a,b)
    this.active=routine
    routine.root.visible=true
  }

  dispose(){
    this.clear()
    this.root.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose()})
    this.root.clear()
    this.scenes.clear()
  }
}
