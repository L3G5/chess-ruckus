import test from 'node:test'
import assert from 'node:assert/strict'
import { BufferAttribute, Mesh } from 'three'
import { appearance } from '../../src/art/player'
import { restPose, sampleIdle, sampleMove } from '../choreography'
import { gestureCue, mirror } from '../choreography/motion'
import { sampleConversation } from '../double-acts'
import { portrait } from '../portraits'
import { lookAcross, lookUpOrDown, tilt } from './index'

test('the steeper angle is confined to human pawns on the board and leaves the local portrait mounting unchanged',()=>{
  for(let d=0;d<=120;d++){
    const x=d/100
    for(const photo of [false,true])for(const pawn of [false,true])for(const close of [false,true]){
      const y=tilt(x,pawn,photo,close)
      const old=Math.min(photo?.71:.566,x*(photo?1.19:.95))
      if(!pawn||photo||close||x<.46)assert.equal(y,old)
      if(d)assert.ok(y>=tilt(x-.01,pawn,photo,close)-1e-8)
      assert.ok(y<=.819)
    }
  }
  assert.ok(tilt(.81,true,false,false)>.8)
})

test('tiny motions keep the iris still and the two actors look across at each other',()=>{
  const idle=restPose()
  for(let i=0;i<220;i++){
    idle.headYaw=.035*Math.cos(i)
    idle.headPitch=.014*Math.sin(i)
    assert.equal(Math.abs(lookAcross(idle,i)),0)
    assert.equal(Math.abs(lookUpOrDown(idle)),0)
    for(const role of ['p','r','q','k','n','b'] as const){
      const p=sampleIdle(role,533,i*.23)
      assert.ok(Math.abs(lookAcross(p,0))<=7)
      assert.ok(Math.abs(lookUpOrDown(p))<=4)
    }
  }
  const a=sampleConversation('r','n',42,.75,false,1,'Brick')
  const b=sampleConversation('n','r',42,.75,true,-1,'Julep')
  assert.ok(lookAcross(a,Math.PI/2)>4)
  assert.ok(lookAcross(b,-Math.PI/2)<-4)
})

test('the weightlifter looks at each weight, the rep checks the megaphone and the knight follows the cork',()=>{
  for(const seed of [0,1,42,43,996,4743,6325]){
    const s=mirror(seed)
    const at=(n:number,t:number)=>sampleMove({role:n===10?'n':'p',variant:n,distance:2,seed},gestureCue(seed,t))
    assert.ok(lookAcross(at(8,.26),0)*s>4)
    assert.ok(lookAcross(at(8,.465),0)*s<-5)
    assert.ok(lookUpOrDown(at(8,.73))<=-3.5)
    assert.ok(lookAcross(at(4,.26),0)*s<0)
    assert.ok(lookAcross(at(4,.615),0)*s>6)
    assert.ok(lookAcross(at(11,.72),0)*s>6)
    assert.ok(lookUpOrDown(at(5,.689))>2)
    assert.ok(lookAcross(at(10,.243),0)>4)
    assert.ok(lookUpOrDown(at(10,.427))>2)
    assert.ok(lookAcross(at(10,.593),0)<-5)
    assert.ok(lookUpOrDown(at(10,.776))<0)
  }
})

test('both eyes move together, eyelids follow a high glance and no residual offset survives a blink or mask',()=>{
  for(const era of ['modern','medieval'] as const)for(const role of ['p','n','r'] as const){
    const p=portrait(appearance({id:'A:c2',color:'w',role},era))
    const mesh=p.root.children[1] as Mesh
    const pos=mesh.geometry.attributes.position
    assert.ok(pos instanceof BufferAttribute)
    const original=pos.array.slice()
    const base=(i:number,coord:number)=>original[3*i+coord]
    for(const x of [-7,-3,0,5,7]){
      p.express('neutral',0,x,2.5)
      for(const start of [0,337]){
        const center=start+100
        assert.ok(Math.abs(pos.getX(center)-base(center,0)-x*.001)<1e-6)
        assert.ok(Math.abs(pos.getY(center)-base(center,1)-.0025)<1e-6)
        assert.ok(pos.getY(start+130)>base(start+130,1)+.002)
        assert.equal(pos.getY(start+309),base(start+309,1))
      }
      const version:number=pos.version
      p.express('neutral',0,x,2.5)
      assert.equal(pos.version,version)
      p.express('neutral',1,x,2.5)
      for(const start of [0,337])for(let col=0;col<13;col++)
        assert.equal(pos.getY(start+col),pos.getY(start+39+col))
      p.mask(true)
      assert.equal(mesh.visible,false)
      p.mask(false)
      p.express('neutral',0)
      assert.equal(pos,mesh.geometry.attributes.position)
      assert.deepEqual(pos.array,original)
    }
    p.dispose?.()
  }
})
