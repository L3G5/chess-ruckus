import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, type Object3D, Vector3 } from 'three'
import type { Casting } from '../../src/art/humans'
import {
  restPose, sampleMove, sampleReaction, sampleVictim, variantCount,
  type Pose, type Reaction, type Role,
} from '../choreography'
import { wardrobe } from './index'

const roles:Role[]=['p','r','n','b','q','k']
const reactions:Reaction[]=['slap','dodge','mock','rude','glare','check','alarm','cheer','mate','shuffle','parcel','talk','select']
const dress=(person:Casting)=>wardrobe(person,'#ba7949')

test('Both teams fit on their squares with clean meshes and reusable geometry',()=>{
  for(const role of roles) for(const era of ['medieval','modern'] as const)
    for(const color of ['w','b'] as const) for(const feminine of [true,false]) {
      const person={piece:{role,color,id:'A:b1'},era,feminine,seed:feminine?420:431}
      const {body,hat}=dress(person)
      const bounds=new Box3().setFromObject(body,true)
      assert.ok(bounds.min.x>-.48 && bounds.max.x<.48 && bounds.max.z<.48)
      assert.ok(bounds.min.y>0)
      const copy=dress(person)
      const pieces=[...body.children,...hat.children]
      const clones=[...copy.body.children,...copy.hat.children]
      for(const [i,mesh] of pieces.entries()) {
        assert.ok(mesh instanceof Mesh)
        assert.equal(mesh.geometry,(clones[i] as Mesh).geometry)
        for(const attribute of ['normal','position','color']) {
          const data=mesh.geometry.getAttribute(attribute).array
          assert.ok(data.every(Number.isFinite))
        }
      }
    }
})

test('Forearms stay joined to moving hands throughout moves, captures and reactions',()=>{
  const end=new Vector3()
  for(const role of roles) {
    const person:Casting={piece:{role,color:'b',id:'A:f2'},era:'medieval',feminine:role==='q',seed:617}
    const {body,gesture}=dress(person)
    const check=(pose:Pose)=>{
      gesture(pose)
      body.updateMatrixWorld()
      for(const i of [1,4]) {
        const [upper,lower,hand]=body.children.slice(i,i+3)
        const joint=(bone:Object3D)=>end.set(0,.23,0).applyMatrix4(bone.matrixWorld)
        assert.ok(joint(upper).distanceTo(lower.position)<1e-6)
        assert.ok(joint(lower).distanceTo(hand.position)<.081)
        assert.ok(hand.matrixWorld.elements.every(Number.isFinite))
      }
    }
    const before=body.children.map(obj=>obj.position.clone())
    for(let j=0;j<=30;j++) {
      const t=j/30
      for(let variant=0;variant<variantCount(role);variant++) {
        check(sampleMove({role,distance:3,seed:10+variant,variant},t))
      }
      for(const reaction of reactions) check(sampleReaction(reaction,role,321,t))
      for(const actor of roles) {
        const spec={role:actor,captured:role,distance:1,seed:3}
        check(sampleVictim(spec,t))
      }
    }
    check(restPose())
    assert.deepEqual(body.children.map(obj=>obj.position),before)
  }
})
