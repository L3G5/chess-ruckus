import { Vector3 } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { Piece } from '../chess/types'
import { specials } from '../ru-variants'
import { duo } from './cast'
import { variantPose } from './index'

const fake={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>fake})}})
const reverse=Boolean(process.env.REVERSE)
const cases:Record<string,number[]>={
  'postcard-rook':[3.16,3.43,4.21],
  'postcard-queen':[5.21,5.36],
  'house-standard':[5.77,5.84,5.94],
}
// Centre-to-centre distances, not skin gaps. Allow for the different
// hand sizes, crown heights and more deeply carved eyes on the wood set.
const distanceBand:Record<string,[number,number]>={
  'postcard-rook':[.061,.211],
  'postcard-queen':[.205,.326],
  'house-standard':[.442,.702],
}
const format=(p:Vector3)=>p.toArray().map(n=>n.toFixed(3).padStart(6)).join(' ')
for(const style of ['festival','court','medieval','modern'] as const){
  const make=(piece:Piece):Figure=>style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
  const head=(f:Figure)=>new Vector3(0,style==='court'?(f.piece.role==='k'?-.117:-.053):0,0).applyMatrix4(f.head.matrixWorld)
  const hand=(f:Figure,s:1|-1)=>new Vector3(0,.026,.022).applyMatrix4(f.handAnchor(s).matrixWorld)
  for(const {id,cast} of specials){
    if(!cases[id])continue
    const [a,b]=duo(id,cast,reverse).map(make)
    for(const u of cases[id]){
      const line=Math.floor(u)
      for(const seat of [0,1] as const){
        const f=seat===0?a:b
        const p=variantPose(id,seat,line,u-line,43)
        f.root.position.set((seat-.5)*1.14,p.lift,0)
        f.pose(p,0,.348*.63,0,1)
        f.root.updateMatrixWorld(true)
      }
      const ah=hand(a,1)
      const bh=hand(b,-1)
      const l=id==='house-standard'?head(a):ah
      const r=id==='postcard-rook'?bh:head(b)
      const [min,max]=distanceBand[id]
      if(l.distanceTo(r)<min||l.distanceTo(r)>max)process.exitCode=1
      console.log(id,style,u,format(l),'→',format(r),'distance',l.distanceTo(r).toFixed(3),'gloves',ah.distanceTo(bh).toFixed(3))
    }
    a.dispose()
    b.dispose()
  }
}
