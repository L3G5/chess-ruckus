import assert from 'node:assert/strict'
import test from 'node:test'
import { Raycaster, Vector3, type Mesh, type Object3D } from 'three'
import { Carved } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { createPosition } from '../chess'
import { sampleMove, variantCount } from '../choreography'
import { glove, mirror, opposite } from '../choreography/motion'

const board=createPosition().board
const seeds=[42,43,322,1221]
const human=['modern','medieval'] as const
const styles=[...human,'court','festival'] as const
const moves=[
  {role:'p',variant:9,distance:2},
  {role:'b',variant:1,distance:Math.sqrt(18)},
  {role:'b',variant:3,distance:Math.sqrt(18)},
] as const

// Only the badge texture and the mock portrait image need a DOM in Node.
function studio(run:()=>void){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
  Object.assign(globalThis,{document:{
    createElement:()=>({getContext:()=>pen}),
    createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
  }})
  try{run()}finally{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else Reflect.deleteProperty(globalThis,'document')
  }
}

test('The raised fist, zipper and halo strokes keep both eyes clear of hands and sleeves',()=>studio(()=>{
  const ray=new Raycaster()
  for(const era of human)for(const move of moves)for(const alternate of [false,true]){
    const index=move.role==='b'?(alternate?61:2):(alternate?51:10)
    const actor=new Player(board[index]!,era)
    const arms=actor.handAnchor(1).parent!.children.slice(1)
    for(const seed of seeds)for(const bearing of [-Math.PI/2,Math.PI/2])for(const tilt of [.348,1.117]){
      const view=new Vector3(0,Math.sin(tilt),Math.cos(tilt))
      for(let i=1;i<48;i++){
        const t=i/48
        const pose=sampleMove({...move,seed},t)
        actor.pose(pose,0,tilt*.63,bearing)
        actor.root.updateMatrixWorld(true)
        const mark=[era,actor.piece.id,seed,bearing,tilt,t].join(' ')
        for(const j of [0,1,3,4])assert.ok(arms[j].scale.y<1.41,mark)
        const gaze=new Vector3(0,0,1).transformDirection(actor.head.matrixWorld)
        if(t>.2&&t<.56)assert.ok(gaze.dot(view)>.64,mark)
        for(const x of [-.052,.052]){
          const eye=actor.head.localToWorld(new Vector3(x,0,.14))
          ray.ray.origin.copy(eye).addScaledVector(view,4)
          ray.ray.direction.copy(view).negate()
          ray.far=4
          assert.equal(ray.intersectObjects(arms,false).length,0,mark)
        }
      }
    }
    actor.dispose()
  }
}))

test('The bishop pauses in the middle of the zip and the pawn opens the punching hand on landing',()=>studio(()=>{
  for(const seed of seeds){
    const side=mirror(seed)
    const at=(t:number)=>sampleMove({...moves[0],seed},t)
    const lifted=at(.39),landing=at(.78)
    assert.equal(lifted.face,'smug')
    assert.equal(glove(lifted,side).gesture,'fist')
    assert.ok(glove(lifted,side).y>.46)
    assert.equal(landing.face,'oops')
    assert.equal(glove(landing,side).gesture,'open')
    assert.ok(landing.headPitch>.25 && landing.headYaw*side>.3)
    const actor=new Player(board[2]!,'modern')
    const tip=(t:number)=>{
      const p=sampleMove({...moves[1],seed},t)
      assert.equal(glove(p,side).gesture,'point')
      actor.pose(p,0,.22)
      actor.root.updateMatrixWorld(true)
      const hand=actor.handAnchor(side),points=hand.geometry.attributes.position
      let end=0
      for(let i=1;i<points.count;i++)if(points.getY(i)>points.getY(end))end=i
      return actor.head.worldToLocal(new Vector3().fromBufferAttribute(points,end).applyMatrix4(hand.matrixWorld))
    }
    const first=tip(.245),middle=tip(.395),last=tip(.56)
    assert.ok(first.x*side>.06 && last.x*side<-.025)
    assert.ok(Math.abs(middle.x)<.058 && middle.y<-.018 && middle.y>-.105)
    assert.ok(tip(.419).distanceTo(tip(.38))<.012)
    actor.dispose()
  }
}))

// In the local frame of the convex print, the radius is one and the bow
// is .15. Include the brass lip surrounding the print and the outer rim.
function clearsPortrait(hand:Mesh,mount:Object3D){
  const local=mount.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const points=hand.geometry.attributes.position
  const pt=new Vector3()
  for(let i=0;i<points.count;i++){
    const {x,y,z}=pt.fromBufferAttribute(points,i).applyMatrix4(local)
    const r=Math.hypot(x,y)
    if(r<=1.056 && z>=-.23 && z<=Math.max(.15*(1-r*r),r>.95?.03:0))return false
  }
  return true
}

test('The moving glove clears the photo and its rim in each set, including the return path',()=>studio(()=>{
  for(const style of styles)for(const move of moves){
    const piece=board[move.role==='p'?11:5]!
    const actor=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
    actor.setPhoto('local-fixture')
    const mount=(actor instanceof Carved?actor.mask:actor.head).children.at(-1)!
    for(const seed of seeds)for(const tilt of [.348,.9,1.117])for(let i=1;i<48;i++){
      const p=sampleMove({...move,seed},i/48)
      actor.pose(p,0,tilt*.63,Math.PI/2,1)
      actor.root.updateMatrixWorld(true)
      assert.ok(clearsPortrait(actor.handAnchor(mirror(seed)),mount),[style,move.role,seed,tilt,i].join(' '))
    }
    actor.dispose()
  }
}))

test('Human wrist adjustments stay with the hand that uses the prop',()=>{
  const both=['b8','r8'],main=['b1','q11','n6'],other=['k2','k7']
  for(const role of ['p','n','b','r','q','k'] as const)for(const seed of [42,43]){
    const side=mirror(seed)
    for(let variant=0;variant<variantCount(role);variant++){
      const spec={role,variant,distance:2,seed}
      const p=sampleMove(spec,.39)
      const id=role+variant
      for(const wrist of [side,opposite(side)]){
        const offset=glove(p,wrist).humanOffset
        const expected=both.includes(id)||(wrist===side?main:other).includes(id)
        assert.equal(offset!==undefined,expected,id+' hand '+wrist)
        if(offset)assert.ok(Math.hypot(offset.y,offset.z)<.2,id)
        for(const special of [{reduced:true},{captured:'p'}] as const)
          assert.equal(glove(sampleMove({...spec,...special},.39),wrist).humanOffset,undefined)
      }
    }
  }
})
