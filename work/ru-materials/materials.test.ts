import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh } from 'three'
import { portrait } from '../portraits'
import { wardrobe } from '../wardrobe'
import { restPose } from '../choreography/model'

test('Each garment carries two normalized finish bytes per vertex through a gesture',()=>{
  for(const era of ['modern','medieval'] as const)for(const color of ['w','b'] as const)
    for(const role of ['p','n','b','r','q','k'] as const){
      const person={piece:{id:'A:g2',role,color},era,seed:784,feminine:role==='q'}
      const head=portrait(person)
      const suit=wardrobe(person,head.skin)
      const face=head.root.children[0] as Mesh
      const hands=[suit.handAnchor(-1),suit.handAnchor(1)]
      const pieces=[...suit.body.children,...suit.hat.children].filter((p):p is Mesh=>
        p instanceof Mesh && !hands.includes(p))
      const patterns=pieces.map(piece=>{
        const {position,weave}=piece.geometry.attributes
        assert.ok(weave.array instanceof Uint8Array && weave.normalized)
        assert.equal(weave.array.length,position.count*2)
        assert.equal(weave.itemSize,2)
        assert.equal(piece.geometry.groups.length,0)
        assert.equal(piece.material,pieces[0].material)
        return weave
      })
      const chest=patterns[0]
      const metal=Array.from({length:chest.count},(_,i)=>chest.getX(i))
      const light=Array.from({length:chest.count},(_,i)=>chest.getY(i))
      assert.ok(metal.includes(0) && metal.includes(1))
      assert.ok(Math.min(...light)>.2 && Math.min(...light)<.6 && Math.max(...light)>.95)
      const pose=restPose()
      Object.assign(pose.left,{x:.24,y:.32,z:.04,gesture:'open'})
      Object.assign(pose.right,{x:-.1,y:.37,z:.18,gesture:'point'})
      suit.gesture(pose)
      for(const hand of hands)assert.equal(hand.material,face.material)
      pieces.forEach((piece,i)=>assert.equal(piece.geometry.attributes.weave,patterns[i]))
      head.dispose?.()
    }
})
