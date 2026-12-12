import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh } from 'three'
import type { Casting } from '../../src/art/humans'
import type { Face } from '../choreography/model'
import { portrait } from './index'

const cast:Casting={
  piece:{id:'A:e1',color:'w',role:'k'},era:'medieval',feminine:false,seed:99511967,
}

test('Portrait meshes share the same head frame and stay within the draw budget',()=>{
  const roles=['k','q','r','b','p','n'] as const
  for(const era of ['medieval','modern'] as const) {
    for(const role of roles) for(const feminine of [true,false]) {
      const p=portrait({...cast,piece:{...cast.piece,role},era,feminine})
      assert.match(p.skin,/^#[0-9a-f]{6}$/i)
      assert.equal(p.root.children.length,2)
      let triangles=0
      for(const part of p.root.children) {
        assert.ok(part instanceof Mesh)
        const g=part.geometry
        assert.ok(g.index)
        triangles+=g.index.count/3
        for(const name of ['position','normal','color']) {
          assert.ok(g.attributes[name].array.every(Number.isFinite))
        }
        assert.ok(g.index.array.every((i:number)=>i<g.attributes.position.count))
      }
      assert.ok(triangles<=7000)
      const skull=p.root.children[0] as Mesh
      skull.geometry.computeBoundingBox()
      const box=skull.geometry.boundingBox!
      assert.ok(box.min.y<=-.169 && box.max.y>=.19)
      assert.ok(box.min.z<-.14 && box.max.z>.164 && box.max.z<.2)
      p.dispose?.()
    }
  }
})

test('Performers reuse the skull and material but keep independent facial poses',()=>{
  const a=portrait(cast),b=portrait(cast)
  const [skull,face]=a.root.children as Mesh[]
  const [other,copy]=b.root.children as Mesh[]
  assert.equal(skull.geometry,other.geometry)
  assert.equal(face.material,copy.material)
  assert.notEqual(face.geometry,copy.geometry)
  let disposed=false
  face.geometry.addEventListener('dispose',()=>{disposed=true})
  a.express('shock',.19)
  assert.equal(skull.morphTargetInfluences?.[0],1)
  assert.equal(other.morphTargetInfluences?.[0],0)
  assert.notDeepEqual(face.geometry.attributes.position.array,copy.geometry.attributes.position.array)
  a.dispose?.()
  assert.ok(disposed)
  b.dispose?.()
})

test('The expression rig retains its buffers and returns exactly to rest after blinking',()=>{
  const p=portrait(cast)
  const eye=(p.root.children[1] as Mesh).geometry
  const buffer=eye.attributes.position.array
  const neutral=buffer.slice()
  const faces:Face[]=['smile','smug','angry','scared','shock','sad','oops','kiss','neutral']
  for(const expression of faces) {
    p.express(expression,0)
    const open=buffer.slice()
    if(expression!=='neutral') assert.notDeepEqual(open,neutral)
    for(const blink of [.53,1]) {
      p.express(expression,blink)
      assert.equal(buffer,eye.attributes.position.array)
      assert.notDeepEqual(buffer,open)
      assert.ok(buffer.every(Number.isFinite))
      assert.ok(eye.attributes.normal.array.every(Number.isFinite))
    }
  }
  p.express('neutral',0)
  assert.deepEqual(buffer,neutral)
  p.dispose?.()
})
