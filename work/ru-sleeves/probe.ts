// Local geometry study. The theatre study checks the compositor and the actual library camera.
import { Raycaster, Vector3 } from 'three'
import { Player } from '../../src/art/player'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, restPose, type Side } from '../choreography'
import { hand, mirror } from '../choreography/motion'
import { createPosition } from '../chess'
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{
  createElement:()=>({getContext:()=>pen}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
}})
const fixed=(x:number)=>x.toFixed(3)
const format=(v:Vector3)=>v.toArray().map(fixed).join(',')
const board=createPosition().board
const tip=(s:Side)=>new Vector3(-.0405*s,.159,.012) // center of the last index finger section
const options=process.argv.slice(2)
if(options.includes('reach')){
  const model=new Player(board[2]!,'modern')
  for(const roll of [-.416,-.2,0,.16,.32])for(const z of [.258,.285,.315,.33]){
    const frames=[]
    for(const x of [.13,.08,.04,0,-.02,-.04,-.06,-.08,-.12,-.16]){
      const p=restPose()
      hand(p,1,1,x-.31,.2,z-.1,roll,'point')
      model.pose(p,0,.22)
      model.root.updateMatrixWorld(true)
      const palm=model.handAnchor(1)
      const h=tip(1).applyMatrix4(palm.matrix)
      frames.push([x,palm.parent!.children[5].scale.y,h.x,h.y,h.z].map(fixed).join(','))
    }
    console.log(roll,z,frames.join('  '))
  }
}
if(options.includes('path'))for(const era of ['modern','medieval','court','festival'] as const){
  for(const i of [2,10,5,11]){
    const piece=board[i]!,role=piece.role
    const model=era==='court'?new Carved(piece):era==='festival'?new Puppet(piece):new Player(piece,era)
    const seed=i<11&&i!==5?42:43,s=mirror(seed)
    const hand=model.handAnchor(s)
    const photo=options.includes('photo')
    if(photo)model.setPhoto('art')
    const arms=model instanceof Player?hand.parent!.children.slice(1):[]
    console.log(era,piece.id,'seed',seed,'time, hand position, arm scales, fingertip in head, mouth mark in sleeve frame, head direction, mood')
    for(let i=2;i<25;i++){
      const t=i/25
      const p=sampleMove({role,variant:role==='b'?1:9,distance:role==='p'?1:Math.sqrt(18),seed},t)
      model.pose(p,0,.22,Math.PI/2,1)
      model.root.updateMatrixWorld(true)
      const dir=new Vector3(0,0,1).transformDirection(model.head.matrixWorld)
      const finger=tip(s).applyMatrix4(hand.matrixWorld)
      const mouth=new Vector3(0,-.092,.154).applyMatrix4(model.head.matrixWorld)
      const reach=arms.filter(x=>x!==model.handAnchor(-1)&&x!==model.handAnchor(1)).map(x=>fixed(x.scale.y))
      console.log(t,format(hand.position),reach.join(','),format(model.head.worldToLocal(finger)),format(hand.parent!.worldToLocal(mouth)),format(dir),p.face)
    }
    model.dispose()
  }
}
if(options.includes('sweep')){
  const view=new Vector3(),ray=new Raycaster()
  const v=new Vector3(),probe=new Vector3()
  const steps=Number(process.env.STEPS||80)
  const seeds=(process.env.SEEDS||'42,43,44,52').split(',').map(Number)
  const bearings=(process.env.BEARINGS||'-1.57,1.57').split(',').map(Number)
  const tilts=(process.env.TILTS||'.348,.91').split(',').map(Number)
  for(const role of ['b','p'] as const)for(const era of ['modern','medieval'] as const){
    for(const photo of [false,true])for(const tilt of tilts){
      view.set(0,Math.sin(tilt),Math.cos(tilt))
      let count=0,one=0,two=0,facing=1,reach=0,gap=1,spot='',hidden='',fingerGap=1
      for(const i of role==='b'?[2,5,58,61]:[10,11,49,51]){
        const actor=new Player(board[i]!,era)
        if(photo)actor.setPhoto('photo')
        const left=actor.handAnchor(-1),right=actor.handAnchor(1),arms=left.parent!.children.slice(1)
        for(const bearing of bearings)for(const seed of seeds){
          const sign=mirror(seed),h=actor.handAnchor(sign)
          const spec={role,distance:role==='p'?1:Math.sqrt(18),variant:role==='b'?1:9,seed}
          for(let frame=1;frame<steps;frame++){
            const time=frame/steps
            const p=sampleMove(spec,time)
            actor.pose(p,0,tilt*.63,bearing)
            actor.root.updateMatrixWorld(true)
            count++
            const dir=v.set(0,0,1).transformDirection(actor.head.matrixWorld).dot(view)
            if(dir<facing){facing=dir;spot=[actor.piece.id,bearing,seed,time].join('/')}
            for(const j of [0,1,3,4])reach=Math.max(reach,arms[j].scale.y)
            gap=Math.min(gap,left.position.distanceTo(right.position))
            let blocked=0
            for(const x of [-.052,.052]){
              const eye=probe.set(x,0,photo?.219:.14).applyMatrix4(actor.head.matrixWorld)
              ray.ray.origin.copy(eye).addScaledVector(view,4)
              ray.ray.direction.copy(view).negate()
              ray.far=4
              if(ray.intersectObjects(arms,false).length)blocked++
            }
            if(blocked){one++;hidden=[actor.piece.id,bearing,seed,time].join('/');if(blocked===2)two++}
            if(role==='b'&&time>=.21&&time<=.59){
              const near=actor.head.worldToLocal(tip(sign).applyMatrix4(h.matrixWorld))
              if(Math.hypot(near.x,near.y+.027)<.177)fingerGap=Math.min(fingerGap,near.z-(photo?.222:.15))
            }
          }
        }
        actor.dispose()
      }
      console.log(role,era,photo?'photo':'face',tilt,count,'one+',one,'both',two,hidden,'min facing',fixed(facing),spot,
        'max reach',fixed(reach),'min palms',fixed(gap),'min index Z',fixed(fingerGap))
    }
  }
}
if(options.includes('print')){
  const temp=new Vector3()
  const steps=Number(process.env.STEPS||80)
  const seeds=(process.env.SEEDS||'42,43,44,52').split(',').map(Number)
  const tilts=(process.env.TILTS||'.348,.91').split(',').map(Number)
  for(const role of ['b','p'] as const)for(const era of ['modern','medieval','court','festival'] as const){
    for(const tilt of tilts){
      let count=0,hits=0,worst=1,spot='',deep='',tipAtLip=1
      for(const i of role==='b'?[2,5,58,61]:[10,11,49,51]){
        const piece=board[i]!
        const actor=era==='court'?new Carved(piece):era==='festival'?new Puppet(piece):new Player(piece,era)
        actor.setPhoto('photo')
        const mount=actor instanceof Carved?actor.mask.children.at(-1)!:actor.head.children.at(-1)!
        for(const seed of seeds){
          const sign=mirror(seed),h=actor.handAnchor(sign)
          const spec={role,distance:role==='p'?1:Math.sqrt(18),variant:role==='b'?1:9,seed}
          for(let frame=1;frame<steps;frame++){
            const time=frame/steps
            const p=sampleMove(spec,time)
            actor.pose(p,0,tilt*.63,Math.PI/2,1)
            actor.root.updateMatrixWorld(true)
            count++
            const toPrint=mount.matrixWorld.clone().invert().multiply(h.matrixWorld)
            const points=h.geometry.attributes.position
            let closest=1
            for(let i=0;i<points.count;i++){
              const {x,y,z}=temp.fromBufferAttribute(points,i).applyMatrix4(toPrint)
              const r=Math.sqrt(x*x+y*y)
              const surface=Math.max(.15*(1-r*r),r>.95?.03:0)
              const dist=Math.max(r-1.056,z-surface,-.23-z)
              if(dist<closest)closest=dist
            }
            if(closest<0){hits++;deep=[actor.piece.id,seed,time].join('/')}
            if(closest<worst){worst=closest;spot=[actor.piece.id,seed,time].join('/')}
            if(role==='b'&&actor instanceof Player&&time>=.34&&time<=.44)
              tipAtLip=Math.min(tipAtLip,tip(sign).applyMatrix4(toPrint).z-.15)
          }
        }
        actor.dispose()
      }
      console.log(role,era,tilt,count,'crossings',hits,deep,'min relative clearance',fixed(worst),spot,'tip Z',fixed(tipAtLip))
    }
  }
}
