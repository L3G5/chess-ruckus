import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { studio, styles } from '../ru-door-knock/model'
import { catchAt, fit, land, tug } from './marks'
import { cast, clearance, distanceToGrip, reachInside } from './model'

const pair:MoveSpec={role:'n',captured:'b',distance:Math.sqrt(5),seed:41}

test('The knight repeats the bow while the salesman is still at full size',()=>{
  assert.equal(captureName(pair),'Bless the round')
  for(const option of [{encore:true},{interlude:true}])assert.notEqual(captureName({...pair,...option}),captureName(pair))
  for(const style of styles)for(const crowded of [true,false]){
    const turns=new Set<number>()
    for(const seed of [41,42,43,44])for(const cameraSide of [-1,1,undefined] as const){
      const spec={...pair,seed,cameraSide,style,crowded}
      assert.deepEqual(sampleMove(spec,0),restPose())
      assert.deepEqual(sampleVictim(spec,0),restPose())
      const first=sampleMove(spec,fit)
      assert.ok(first.pitch>.76)
      assert.ok(sampleMove(spec,tug).pitch<.05)
      assert.equal(sampleMove(spec,tug).face,'shock')
      assert.equal(sampleMove(spec,.625).pitch,first.pitch)
      const flail=sampleVictim(spec,.47)
      const pin=sampleVictim(spec,catchAt)
      turns.add(Math.abs(pin.yaw))
      assert.equal(pin.face,'shock')
      for(const hand of ['left','right'] as const){
        assert.equal(first[hand].gesture,'fist')
        assert.equal(flail[hand].gesture,'open')
        assert.ok(Math.abs(flail[hand].x)>Math.abs(pin[hand].x)+.11)
        assert.ok(flail[hand].y>pin[hand].y+.33)
      }
      assert.equal(sampleVictim(spec,.653).scale,1)
      assert.equal(sampleVictim(spec,land).scale,0)
      const final=sampleMove(spec,land)
      assert.equal(final.lift,0)
      assert.equal(final.advance,1)
      assert.equal(Math.abs(final.side),0)
      assert.equal(final.forward??0,0)
      for(let i=0;i<=200;i++){
        const p=sampleMove(spec,i/200)
        if(p.advance>.25&&p.advance<.75)assert.ok(p.lift>1.2)
      }
      assert.deepEqual(sampleMove(spec,1),restPose(1))
    }
    assert.equal(turns.size,4)
  }
})

test('Both hands meet the rim, the customer enters the hoop, the salesman gets stuck',()=>studio(()=>{
  for(const style of styles)for(const seed of [41,42,43,44]){
    for(const side of [-1,1] as const)for(const photo of [true,false])for(const steep of [true,false]){
      const take=cast(style,seed,side,false,photo,steep)
      const context=JSON.stringify({style,seed,side,photo,steep})
      try{
        take.pose(fit)
        const hoop=take.props.root.getObjectByName('Halo') as Mesh
        assert.ok(hoop.visible,context)
        assert.ok(reachInside(take)>.02,context)
        for(const t of [.18,.26,.304,fit,.36,tug,.404,.44,.47,.504,.512,catchAt,.56,.625]){
          take.pose(t)
          const info=context+' at '+t
          if(t<=.404){
            assert.ok(distanceToGrip(take,-1)<0,info)
            assert.ok(distanceToGrip(take,1)<0,info)
          }
          const knight=clearance(hoop,take.knight)
          const bishop=clearance(hoop,take.bishop)
          assert.ok(knight.head>0&&bishop.head>0,info)
          if(t===tug)assert.ok(reachInside(take)<-.15,info)
          if(t===.47)assert.ok(hoop.position.y>1.28&&Math.abs(hoop.rotation.x)<.06,info)
          if(t===.56){
            assert.ok(hoop.position.y<.4&&Math.abs(hoop.position.z)<.04,info)
            assert.ok(Math.min(bishop.body,bishop.hands)<.04,info)
          }
        }
      }finally{take.dispose()}
    }
  }
}))

test('Seeking and reversing actor order preserves the hoop. Reduced motion clears it',()=>studio(()=>{
  for(const style of styles){
    const take=cast(style,42,undefined,true,true)
    const sample=(t:number,reverse=false)=>{
      take.pose(t,reverse)
      const out:number[]=[]
      take.props.root.traverseVisible(m=>{if(m instanceof Mesh)out.push(...m.matrixWorld.elements)})
      return out
    }
    const bright=sample(.186)
    const hands=sample(fit)
    const pinned=sample(catchAt,true)
    assert.equal(bright.length,32)
    assert.equal(hands.length,16)
    assert.equal(pinned.length,16)
    assert.notDeepEqual(pinned,hands)
    assert.deepEqual(sample(.975),[])
    assert.deepEqual(sample(fit,true),hands)
    assert.deepEqual(sample(land,true),[])
    assert.deepEqual(sample(.186,true),bright)
    assert.deepEqual(sample(catchAt),pinned)
    take.spec.reduced=true
    assert.deepEqual(sample(fit),[])
    assert.equal(sampleMove(take.spec,fit).lift,0)
    take.dispose()
  }
}))
