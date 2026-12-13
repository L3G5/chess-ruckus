import { Mesh } from 'three'
import { Puppet } from '../../src/art/puppet'
import { center } from '../../src/art/stage'
import { path } from '../../src/art/show'
import { createPosition } from '../chess'
import { sampleMove, sampleVictim } from '../choreography'
import { sampleIdle } from '../choreography/reactions'
import { StageProps } from '../props'
import { specFor } from '../ru-props/rehearse'

// In the crowded exd3 from critic-sight, the e1 king is now on e3 and
// the b1 knight is on c3. Reuse those particular costumes and expressions.
export function company() {
  const {board}=createPosition()
  const [pawn,queen,king,knight]=[12,59,4,1].map(square=>new Puppet(board[square]!))
  const props=new StageProps()
  function sample(seed:number,t:number,yaw:number,elevation:number) {
    const spec=specFor('pq',seed)
    props.clear()
    const look=(actor:Puppet)=>{
      const {x,z}=actor.root.position
      return elevation*.63+(x*Math.sin(yaw)+z*Math.cos(yaw))*.032
    }
    for(const [model,square] of [[king,20],[knight,18]] as const){
      const pose=sampleIdle(model.piece.role,model.seed,8+t*3)
      model.root.position.copy(center(square))
      model.pose(pose,yaw,look(model))
      model.root.updateMatrixWorld(true)
    }
    for(const model of [queen,pawn]){
      const victim=model===queen
      const pose=(victim?sampleVictim:sampleMove)(spec,t)
      const {at,bearing}=path(pose,victim?19:12,19,yaw,1,victim?12:undefined)
      model.root.position.copy(at)
      model.root.position.y+=pose.lift
      model.pose(pose,yaw,look(model),bearing)
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,pose,'festival',victim,yaw)
    }
    props.root.updateMatrixWorld(true)
    const fruit:Mesh[]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)fruit.push(o)})
    return fruit
  }
  function dispose() {
    for(const actor of [pawn,queen,king,knight])actor.dispose()
    props.dispose()
  }
  return {pawn,queen,king,knight,sample,dispose}
}
