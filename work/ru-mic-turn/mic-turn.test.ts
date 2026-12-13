import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {captureName,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {studio,styles} from '../ru-door-knock/model'
import {clearance,setup} from './fixture'
import {away,flip,gap,hide,land,offer,slap,touch,turn,up} from './marks'

test('The bishop asks the first question and declines to answer the second',()=>{
  for(const style of styles)for(const cameraSide of [-1,1] as const){
    for(const distance of [Math.SQRT2,2*Math.SQRT2,7*Math.SQRT2]){
      const spec:MoveSpec={role:'b',captured:'q',seed:42,style,distance,cameraSide,propSide:opposite(cameraSide)}
      assert.equal(captureName(spec),'An exclusive')
      assert.notEqual(captureName({...spec,encore:true}),captureName(spec))
      assert.notEqual(captureName({...spec,interlude:true}),captureName(spec))
      const bishop=(t:number)=>sampleMove(spec,t)
      const queen=(t:number)=>sampleVictim(spec,t)
      assert.equal(bishop(offer).face,'smug')
      assert.equal(glove(bishop(offer),cameraSide).gesture,'fist')
      assert.equal(glove(queen(touch),opposite(cameraSide)).gesture,'point')
      assert.equal(queen(touch).face,'smug')
      assert.equal(bishop(turn).face,'shock')
      assert.deepEqual(bishop(turn),bishop(.52))
      assert.ok(bishop(slap).blink>.99)
      assert.equal(bishop(hide).face,'scared')
      assert.equal(glove(bishop(hide),opposite(cameraSide)).gesture,'open')
      assert.equal(glove(queen(hide),opposite(cameraSide)).gesture,'open')
      assert.equal(queen(hide).face,'smug')
      assert.equal(queen(.66).scale,1)
      assert.equal(queen(.75).scale,0)
      assert.ok(Math.abs((1-bishop(offer).advance)*distance-gap)<1e-8)
      assert.equal(bishop(offer).advance,bishop(away).advance)
      assert.equal(bishop(land).advance,1)
      assert.equal(bishop(.86).face,'oops')
      assert.equal(bishop(1).advance,1)
    }
  }
})

test('The same hand holds the mic through the turn, the finger touches the flag and the free hand covers the foam',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const seed of [41,42,43,44]){
    const photo=seed%2===1
    const {pose,spec,lead,partner,props,dispose}=setup(style,side,seed,photo,seed<43)
    try{
      spec.propSide=opposite(side)
      pose(offer)
      const mic=props.root.getObjectByName('Interview microphone')!
      const original=mic.matrixWorld.toArray()
      const axis=()=>new Vector3(0,1,0).transformDirection(mic.matrixWorld).z
      for(const t of [up,.288,offer,.38,touch,flip,.433,.441,.452,turn,.514,.55,slap,.601,hide,.651]){
        pose(t,t>touch)
        const label=[style,side,seed,t].join(' ')
        assert.ok(mic.visible&&mic.matrixWorld.elements.every(Number.isFinite),label)
        const grip=clearance(lead.handAnchor(side),mic,'grip')
        assert.ok(grip<0,label+' grip '+grip)
        for(const head of [lead.head,partner.head]){
          const d=clearance(head,mic)
          assert.ok(d>=0,label+' face '+d)
        }
        if(t===up)assert.ok(axis()<-.34)
        if(t>=offer&&t<=flip)assert.ok(axis()>.75)
        if(t>=touch&&t<=.441){
          const d=clearance(partner.handAnchor(opposite(side)),mic,'flag')
          assert.ok(Math.abs(d)<.009,label+' finger '+d)
        }
        if(t>=turn&&t<=.55)assert.ok(axis()<-.73)
        const cover=clearance(lead.handAnchor(opposite(side)),mic)
        if(t===turn)assert.ok(cover>.2)
        if(t>=slap&&t<=hide)assert.ok(Math.abs(cover)<.016,label+' cover '+cover)
      }
      for(const t of [.12,away,.74,land,.975,1]){
        pose(t)
        let count=0
        props.root.traverseVisible(m=>{if(m instanceof Mesh)count++})
        assert.equal(count,0)
      }
      pose(offer,true)
      assert.deepEqual(mic.matrixWorld.toArray(),original)
      spec.reduced=true
      pose(turn)
      assert.equal(props.root.visible,false)
      assert.equal(sampleMove(spec,turn).face,'neutral')
    }finally{dispose()}
  }
}))
