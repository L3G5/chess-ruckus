import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh} from 'three'
import {captureName,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {studio,styles} from '../ru-door-knock/model'
import {clearance,setup} from './fixture'
import {away,damp,first,gap,land,listen,second,tip} from './marks'

test('The second pluck lifts the bishop higher and the queen waits to hear the echo',()=>{
  for(const style of styles)for(const cameraSide of [-1,1] as const){
    for(const distance of [1,Math.SQRT2,3,7*Math.SQRT2]){
      const spec:MoveSpec={role:'q',captured:'b',seed:42,style,distance,cameraSide,propSide:opposite(cameraSide)}
      assert.equal(captureName(spec),'Hold my note')
      assert.notEqual(captureName({...spec,encore:true}),captureName(spec))
      assert.notEqual(captureName({...spec,interlude:true}),captureName(spec))
      const bishop=(t:number)=>sampleVictim(spec,t)
      const queen=(t:number)=>sampleMove(spec,t)
      const separation=(t:number)=>distance*(1-queen(t).advance)-(queen(t).forward??0)-(bishop(t).forward??0)
      for(const t of [first,second,damp,listen]){
        assert.ok(Math.abs(separation(t)-gap)<1e-7)
        assert.equal(glove(queen(t),cameraSide).gesture,'point')
        assert.equal(glove(queen(t),opposite(cameraSide)).gesture,'fist')
        assert.equal(bishop(t).scale,1)
      }
      const small=bishop(.397)
      const large=bishop(.532)
      assert.equal(small.face,'shock')
      assert.ok(small.blink>.99&&large.blink>.99)
      assert.ok(small.lift>bishop(first).lift+.08)
      assert.ok(bishop(.454).lift<small.lift*.3)
      assert.ok(large.lift>small.lift+.08)
      assert.ok(large.roll*small.roll<0)
      for(const t of [damp,.594,listen]){
        assert.equal(bishop(t).left.gesture,'open')
        assert.equal(bishop(t).right.gesture,'open')
        assert.ok(bishop(t).left.y>.25&&bishop(t).right.y>.25)
      }
      assert.ok(bishop(.566).pitch-bishop(.594).pitch>.16)
      assert.equal(queen(listen).face,'oops')
      assert.equal(bishop(.649).scale,1)
      assert.equal(bishop(.76).scale,0)
      assert.ok(queen(.845).lift>.02)
      assert.equal(queen(land).advance,1)
      assert.ok(queen(land).forward===0)
      assert.equal(queen(1).advance,1)
    }
  }
})

function opening(steel:Mesh){
  const p=steel.geometry.attributes.position
  let left=-Infinity,right=Infinity,i=0
  while(i<p.count){
    const y=p.getY(i),z=p.getZ(i++)
    if(y<tip-.002)continue
    if(z>0)right=Math.min(z,right)
    else left=Math.max(z,left)
  }
  return right-left
}

test('The finger bends and damps the steel while the other hand keeps its grip',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const seed of [41,42,43,44]){
    const {pose,spec,lead,partner,props,dispose}=setup(style,side,seed,seed%2===1,seed<43)
    try{
      spec.propSide=opposite(side)
      pose(.245)
      const grip=props.root.getObjectByName('Tuning fork')!
      const steel=props.root.getObjectByName('Steel tines') as Mesh
      const rest=opening(steel)
      assert.ok(rest>.19)
      const finger=lead.handAnchor(side)
      const hand=lead.handAnchor(opposite(side))
      const visit=(t:number)=>{
        pose(t,t>first)
        const label=[style,side,seed,t].join(' ')
        assert.ok(grip.visible&&grip.matrixWorld.elements.every(Number.isFinite),label)
        assert.ok(clearance(hand,grip,t).handle<0,label+' grip')
        assert.ok(clearance(lead.head,grip,t).tines>0,label+' queen')
        assert.ok(clearance(partner.head,grip,t).tines>0,label+' bishop')
        return clearance(finger,grip,t)
      }
      for(const t of [.314,.34,first,.451,.485,second,damp,.593,.62]){
        const d=visit(t)
        assert.ok(Math.abs(d.tines)<.007&&d.height>.44,[style,t,d.tines,d.height].join(' '))
        if(t===first||t===second)assert.ok(opening(steel)<rest-.12)
        if(t>=damp)assert.equal(opening(steel),rest)
      }
      visit(second)
      const pressed=steel.geometry.attributes.position.array.slice()
      for(const t of [.375,.506]){
        visit(t)
        assert.ok(opening(steel)>rest+.064)
      }
      for(const t of [.382,.519])assert.ok(visit(t).tines>.085)
      visit(second)
      assert.deepEqual(steel.geometry.attributes.position.array,pressed)
      for(const t of [.15,away,.74,land,.975,1]){
        pose(t)
        let count=0
        props.root.traverseVisible(m=>{if(m instanceof Mesh)count++})
        assert.equal(count,0)
      }
      spec.reduced=true
      pose(second)
      assert.equal(props.root.visible,false)
      assert.equal(sampleMove(spec,second).face,'neutral')
    }finally{dispose()}
  }
}))
