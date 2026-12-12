import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Mesh, Vector3, type Object3D } from 'three'
import { Player } from '../../src/art/player'
import { sampleReaction } from '../choreography/reactions'
import { restPose } from '../choreography/model'
import { player } from '../ru-acting/cast'
import { Rehearsal, moments } from '../ru-serial-acting/rehearse'
import { createPosition } from '../chess'

function withStudio(fn:()=>void){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
  Object.assign(globalThis,{document:{
    createElement:()=>({getContext:()=>pen}),
    createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
  }})
  try{fn()}finally{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else Reflect.deleteProperty(globalThis,'document')
  }
}
const eras=['modern','medieval'] as const
const worldScale=new Vector3()
function rigid(item:Object3D){
  item.getWorldScale(worldScale)
  const {x,y,z}=worldScale
  assert.ok(Math.max(x,y,z)-Math.min(x,y,z)<1e-6,'uneven scale '+worldScale.toArray().join(' '))
}

test('Stretch reaches the shoulders but the head, photo, base and role badge keep their proportions',()=>withStudio(()=>{
  for(const era of eras)for(const piece of createPosition('standard').board){
    if(!piece)continue
    const fig=new Player(piece,era)
    const pose=restPose()
    const shell=fig.head.parent!
    const hat=fig.head.children[1]
    const scale=hat.scale.clone(),angle=hat.quaternion.clone()
    const count=fig.head.children.length
    fig.setPhoto('test')
    const mount=fig.head.children[count]
    assert.ok(mount instanceof Group)
    const base=fig.head.position.y
    for(const stretch of [.44,.555,1,1.33,1.46]){
      pose.stretch=stretch
      fig.pose(pose,0,.65)
      fig.root.updateMatrixWorld()
      for(const part of [fig.head,mount,shell.children[0],shell.children[2]])rigid(part)
      if(stretch<.56)assert.ok(fig.head.position.y<base*.7)
      if(stretch===1)assert.ok(Math.abs(fig.head.position.y-base)<1e-6)
    }
    fig.setPhoto()
    assert.equal(fig.head.children.length,count)
    assert.ok(scale.equals(hat.scale)&&angle.equals(hat.quaternion))
    fig.dispose()
  }
}))

test('A missed slap clears the tucked head, with and without a helmet or portrait',()=>withStudio(()=>{
  const palm=new Box3(),head=new Box3(),one=new Box3()
  for(const era of eras)for(const side of [-1,1] as const){
    const a=new Player(player('p',true),era)
    const b=new Player(player('p',false,true),era)
    for(const photo of [false,true]){
      b.setPhoto(photo?'test':undefined)
      for(const tilt of [.21,.68])for(let i=31;i<60;i++){
        const t=i/100
        const swing=sampleReaction('slap','p',42,t,side)
        const duck=sampleReaction('dodge','p',42,t,side===1?-1:1)
        a.pose(swing,0,tilt,side*Math.PI/2)
        b.pose(duck,0,tilt,-side*Math.PI/2)
        a.root.position.set(0,swing.lift,0)
        b.root.position.set(side,duck.lift,0)
        for(const f of [a,b])f.root.updateMatrixWorld()
        palm.setFromObject(a.handAnchor(side),true)
        head.makeEmpty()
        b.head.traverseVisible(m=>{
          if(m instanceof Mesh)head.union(one.setFromObject(m,true))
        })
        assert.ok(!palm.intersectsBox(head),[era,t,side,tilt,photo].join(' '))
      }
    }
    a.dispose()
    b.dispose()
  }
}))

test('A pawn carries the iron by the handle, and lets go in the final chapter',()=>withStudio(()=>{
  const rehearsal=new Rehearsal()
  const bar=new Vector3(),knuckles=new Vector3()
  try{
    for(const style of eras)for(const seed of [2,3,42,45])for(const moment of moments('p')){
      for(const t of [.14,.2,.269,.341,.568,.798,.852]){
        const {actor,pose}=rehearsal.frame('iron',moment,t,style,seed,.661,1.253,.114)
        const iron=rehearsal.props.root.getObjectByName('Did I leave it on?')!
        bar.set(-.031,.049,0).applyMatrix4(iron.matrixWorld)
        knuckles.set(0,.042,.047).applyMatrix4(actor.handAnchor(-1).matrixWorld)
        if(moment==='taken'&&t>.5){
          assert.ok(knuckles.distanceTo(bar)>.07)
          assert.equal(pose.left.gesture,'open')
        }else assert.ok(knuckles.distanceTo(bar)<1e-5)
      }
    }
  }finally{rehearsal.dispose()}
}))
