import { Group, Mesh, Vector3, Triangle } from 'three'
import { restPose, sampleMove, sampleVictim, type MoveSpec, type Side } from '../choreography'
import { mirror } from '../choreography/motion'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function cast(style:Style,seed:number,side?:Side,crowded=false,photo=false,tilt=.22,distance=Math.SQRT2){
  const white=(seed&1)===1
  const bishop=actor(style,(white?0:56)+(seed<43?2:5))
  const rook=actor(style,(white?56:0)+(seed<43?0:7))
  if(photo)for(const model of [bishop,rook])model.setPhoto('local-fixture')
  const spec:MoveSpec={role:'b',captured:'r',seed,cameraSide:side,distance,crowded,style,photo}
  const near=side??mirror(seed)
  const props=new StageProps()
  const heading=near*(tilt>.4?3:1.571)
  const audience=new Group()
  const observers:ReturnType<typeof actor>[]=[]
  if(crowded)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(a===b&&a<=0)continue
    const extra=actor(style,[2,3,4,8][(a*3+b+4)%4])
    extra.root.position.set((a-b)/Math.SQRT2,0,(a+b)/Math.SQRT2)
    extra.pose(restPose(),heading,tilt,0,0)
    audience.add(extra.root)
    observers.push(extra)
  }
  audience.updateMatrixWorld(true)
  function sample(t:number,reverse=false) {
    props.clear()
    for(const model of reverse?[rook,bishop]:[bishop,rook]){
      const second=model===rook
      const p=second?sampleVictim(spec,t):sampleMove(spec,t)
      const k=second?-1:1
      model.root.position.set(k*p.side,p.lift,k*(p.forward??0)-(second?0:distance*(1-p.advance)))
      const reveal=Math.min(1,Math.min(t,1-t)*6)
      model.pose(p,heading,tilt,second?Math.PI*near-heading:-heading,reveal*reveal*(3-2*reveal))
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,p,style,second,heading)
    }
    props.root.updateMatrixWorld(true)
  }
  return {sample,bishop,rook,props,audience,near,style,spec,dispose(){
    for(const extra of observers)extra.dispose()
    bishop.dispose()
    rook.dispose()
    props.dispose()
  }}
}

// Unsigned distance from the bell centre to the closest costume triangle.
export function seal({rook,props}:ReturnType<typeof cast>){
  const bell=props.root.getObjectByName('Cold bell')!
  const target=new Vector3().setFromMatrixPosition(bell.matrixWorld)
  const point=new Vector3(),tri=new Triangle()
  let dist=Infinity
  rook.head.parent!.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const p=m.geometry.attributes.position,index=m.geometry.index
    const count=index?.count??p.count
    for(let i=0;i<count;i+=3) {
      tri.a.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(m.matrixWorld)
      tri.b.fromBufferAttribute(p,index?index.getX(i+1):i+1).applyMatrix4(m.matrixWorld)
      tri.c.fromBufferAttribute(p,index?index.getX(i+2):i+2).applyMatrix4(m.matrixWorld)
      tri.closestPointToPoint(target,point)
      if(dist>target.distanceToSquared(point))dist=target.distanceToSquared(point)
    }
  })
  return Math.sqrt(dist)
}
