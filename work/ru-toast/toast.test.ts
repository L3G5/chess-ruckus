import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Raycaster, Vector3 } from 'three'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { actionTime, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { scoreMove } from '../foley/score'
import { StageProps } from '../props'
import { player } from '../ru-acting/cast'
import { mockCanvas } from '../ru-serial-acting/rehearse'
import { doubleToast, presentToast } from './index'

const distance=Math.sqrt(5)
const base:MoveSpec={role:'n',captured:'n',seed:42,distance}

test('the toast leaves the carved knights, reduced motion and other duets alone',()=>{
  const p=sampleMove(base,.468)
  assert.equal(presentToast(p,.468,1.57,42,false,'court'),p)
  assert.equal(doubleToast(base),true)
  for(const change of [{encore:true},{interlude:true},{reduced:true},{role:'b'},{captured:'q'}] as const)
    assert.equal(doubleToast({...base,...change}),false)
})

// Look through the point midway between the two outer lips. Intersect the
// actual triangles from opposing directions at the same height and depth.
// A tiny overlap seats both gilded rims even on a six-sided tube section.
function gap(a:Mesh,b:Mesh){
  const lip=(cup:Mesh)=>new Vector3(0,.196,.112).applyMatrix4(cup.matrixWorld)
  const mid=lip(a).lerp(lip(b),.5)
  const hit=(cup:Mesh,direction:number)=>{
    const axis=new Vector3(direction,0,0)
    const ray=new Raycaster(mid.clone().addScaledVector(axis,-.4),axis)
    const {point}=ray.intersectObject(cup,false)[0]
    assert.ok(cup.worldToLocal(point.clone()).y>.186)
    return point.x
  }
  return hit(b,1)-hit(a,-1)
}

test('both glass cues hit the actual rims in either hand, with room for a rebound',()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  mockCanvas()
  const props=new StageProps()
  try{
    for(const style of ['modern','medieval','festival'] as const){
      const actors=[true,false].flatMap(white=>[false,true].map(file=>{
        const piece=player('n',white,file)
        return style==='festival'?new Puppet(piece):new Player(piece,style)
      }))
      for(const lead of actors)for(const other of actors){
        if(lead.piece.color===other.piece.color)continue
        for(const seed of [42,43])for(const slow of [true,false])for(const flip of [true,false]){
          const spec={...base,seed,slow}
          const camera=flip?Math.PI:0
          const frame=(t:number)=>{
            props.clear()
            for(const victim of [false,true]){
              const actor=victim?other:lead
              const angle=(victim?-1:1)*(flip?-1:1)*Math.PI/2
              const raw=(victim?sampleVictim:sampleMove)(spec,t)
              const pose=presentToast(raw,t,angle,seed,victim,style)
              actor.root.position.set(victim?0:distance*(pose.advance-1),pose.lift,(victim?1:-1)*pose.side)
              actor.pose(pose,camera,.219,angle)
              actor.root.updateMatrixWorld(true)
              props.update(spec,t,actor,pose,style,victim,camera)
              if(style!=='festival'){
                const forward=new Vector3(0,0,1).transformDirection(actor.head.matrixWorld)
                assert.ok(forward.z*Math.cos(camera)>.50)
              }
            }
            props.root.updateMatrixWorld(true)
            return props.root.getObjectsByProperty('name','Double toast').map(c=>c.children[0] as Mesh)
          }
          const clinks=scoreMove(spec,1000).hits.filter(h=>h.sound==='glass')
          assert.equal(clinks.length,2)
          for(const hit of clinks){
            const t=actionTime(hit.at,slow)
            const [a,b]=frame(t)
            const separation=gap(a,b)
            assert.ok(separation<=0&&separation>-.005,[style,lead.piece.id,other.piece.id,seed,slow,flip,t,separation].join(' '))
          }
          const [a,b]=frame(.5)
          const lip=(cup:Mesh)=>new Vector3(0,.196,.112).applyMatrix4(cup.matrixWorld)
          assert.ok(lip(b).x-lip(a).x>.11)
        }
      }
      for(const actor of actors)actor.dispose()
    }
  }finally{
    props.dispose()
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else Reflect.deleteProperty(globalThis,'document')
  }
})
