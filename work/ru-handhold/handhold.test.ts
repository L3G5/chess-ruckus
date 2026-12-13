import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh} from 'three'
import {captureName,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,mirror,opposite} from '../choreography/motion'
import {studio,styles} from '../ru-door-knock/model'
import {cast,contacts} from './model'
import {bump,catchBar,land,snap,strain} from './marks'

const scene:MoveSpec={role:'n',captured:'p',distance:Math.sqrt(5),seed:42}

test('All aboard keeps both fists on the bar through the fall',()=>{
  assert.equal(captureName(scene),'All aboard')
  assert.notEqual(captureName({...scene,encore:true}),'All aboard')
  assert.notEqual(captureName({...scene,interlude:true}),'All aboard')
  for(const style of styles)for(const crowded of [false,true])for(const seed of [42,43]){
    for(const cameraSide of [1,-1,undefined] as const){
      const spec={...scene,style,crowded,cameraSide,seed}
      const side=cameraSide??mirror(seed)
      assert.deepEqual(sampleMove(spec,0),restPose())
      assert.deepEqual(sampleVictim(spec,0),restPose())
      assert.equal(glove(sampleMove(spec,.27),opposite(side)).gesture,'point')
      assert.equal(glove(sampleMove(spec,.39),side).gesture,'fist')
      const board=sampleVictim(spec,catchBar)
      const load=sampleVictim(spec,strain)
      const flying=sampleVictim(spec,snap)
      const surprise=sampleVictim(spec,.59)
      assert.ok(load.lift<board.lift&&flying.lift>load.lift+.47)
      assert.ok(side*flying.roll<-.36)
      assert.ok(side*surprise.roll>0)
      assert.equal(sampleMove(spec,.55).face,'shock')
      assert.equal(surprise.face,'scared')
      assert.equal(sampleVictim(spec,bump).scale,1)
      assert.ok(sampleVictim(spec,bump).lift<.003)
      for(const t of [catchBar,strain,.41,.49,snap,.56,.603,bump,.70]){
        const rider=sampleVictim(spec,t)
        for(const hand of [rider.left,rider.right]){
          assert.equal(hand.gesture,'fist')
          assert.equal(hand.grasp,1)
        }
      }
      assert.equal(sampleVictim(spec,land).scale,0)
      const arrived=sampleMove(spec,land)
      assert.equal(arrived.advance,1)
      assert.equal(arrived.lift,0)
      assert.equal(Math.abs(arrived.side),0)
      assert.deepEqual(sampleMove(spec,1),restPose(1))
      assert.equal(sampleVictim(spec,1).scale,0)
    }
  }
})

test('The latch follows three grips on either side, in reverse and after a seek',()=>studio(()=>{
  for(const style of styles)for(const crowded of [false,true])for(const seed of [41,42]){
    for(const cameraSide of [1,-1,undefined] as const){
      const take=cast(style,seed,cameraSide,crowded,seed===41,crowded)
      const matrices=()=>{
        const out:number[]=[]
        take.props.root.traverseVisible(m=>{if(m instanceof Mesh)out.push(...m.matrixWorld.elements)})
        return out
      }
      take.pose(.452)
      const mark=matrices()
      assert.equal(mark.length,32)
      for(const t of [catchBar,strain,.4,.457,.489,snap,.54,.57,.60,.629,bump]){
        take.pose(t,t>.452)
        const {drift,upper,clearance,joint,strain:stretch}=contacts(take)
        const info=JSON.stringify({style,crowded,seed,cameraSide,t,drift,upper,clearance,joint,stretch})
        assert.ok(drift<.002&&clearance<.001,info)
        if(t<.63)assert.ok(upper<0,info)
        if(t<=snap)assert.ok(joint<1e-6&&stretch<.014,info)
        if(t===.57)assert.ok(joint>.36,info)
      }
      take.pose(.975)
      assert.deepEqual(matrices(),[])
      take.pose(.452,true)
      assert.deepEqual(matrices(),mark)
      take.spec.reduced=true
      take.pose(.452)
      assert.deepEqual(matrices(),[])
      assert.equal(sampleMove(take.spec,.452).lift,0)
      take.dispose()
    }
  }
}))

test('The passenger swings wider in clear space and the conductor clears the middle rank',()=>{
  const lifts=new Set<number>()
  for(const seed of [0,41,42,43,44,-134,11672]){
    const open={...scene,seed,crowded:false}
    const busy={...open,crowded:true}
    lifts.add(sampleVictim(open,snap).lift)
    assert.ok(Math.abs(sampleVictim(open,snap).forward!)>.71)
    assert.ok(Math.abs(sampleVictim(busy,snap).forward!)<.12)
    for(const spec of [busy,open])for(let i=0;i<1000;i++){
      const t=i/1000
      const rider=sampleVictim(spec,t)
      const lead=sampleMove(spec,t)
      if(lead.advance>.25&&lead.advance<.75)assert.ok(lead.lift>1.2)
      if(t<.68)assert.equal(rider.scale,1)
      if(t>=bump)assert.ok(Math.abs(rider.forward??0)<.41)
    }
  }
  assert.equal(lifts.size,7)
})
