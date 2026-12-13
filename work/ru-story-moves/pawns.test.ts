import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Vector3} from 'three'
import {gestureTime,mirror,opposite} from '../choreography/motion'
import {scoreMove} from '../foley/score'
import {inside,outline} from '../ru-angle/contact'
import {stage,styles,studio} from './model'

test('the pawn carries the iron by its handle through both jets of steam',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const cast=stage(style,8,true)
    try{
      for(const t of [.177,.299,.419,.54,.672,.875]){
        cast.draw(12,t,seed)
        const iron=cast.locate('Steam iron')
        const handle=new Vector3(-.031,.049,0).applyMatrix4(iron.matrixWorld)
        const palm=new Vector3().setFromMatrixPosition(cast.lead.handAnchor(mirror(seed)).matrixWorld)
        assert.ok(handle.distanceTo(palm)<.082,style+' '+t+' '+handle.distanceTo(palm))
        const lit=t===.299||t===.54
        assert.equal(iron.parent?.visible,true)
        if(lit)assert.ok(cast.locate('Puff 0').visible)
        if(t===.419)assert.throws(()=>cast.locate('Puff 0'))
      }
    }finally{cast.dispose()}
  }
}))

test('nine grains reach the other hand before spilling over the edge of the glove',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,53,false)
    try{
      c.draw(13,.664,seed)
      const palm=c.lead.handAnchor(opposite(mirror(seed)))
      const local=palm.matrixWorld.clone().invert()
      const points=Array.from({length:9},(_,i)=>c.center('Crystal '+i).applyMatrix4(local))
      for(const p of points)assert.ok(p.y>.073&&p.y<=.152&&Math.abs(p.x)<.057,style+' '+p.toArray())
      c.draw(13,.796,seed)
      assert.ok(c.center('Crystal 0').applyMatrix4(palm.matrixWorld.clone().invert()).y<.055)
    }finally{c.dispose()}
  }
}))

test('the pigeon gets the roll and takes it out of reach, including when scrubbed backwards',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,49,true)
    const at=(t:number)=>{
      c.draw(14,t,seed)
      const bill=c.center('Pigeon'),roll=c.center('Bread roll')
      const hand=c.lead.handAnchor(mirror(seed))
      return {bill:bill.distanceTo(roll),hand:hand.getWorldPosition(new Vector3()).distanceTo(roll),
        wing:c.locate('Wing 0').matrixWorld.elements.slice()}
    }
    try{
      const grab=at(.471)
      const leave=at(.826)
      assert.ok(at(.26).bill>grab.bill+.1)
      assert.ok(leave.bill<.14&&leave.hand>grab.hand+.15)
      assert.deepEqual(at(.471),grab)
      assert.notDeepEqual(at(.515).wing,grab.wing)
    }finally{c.dispose()}
  }
}))

test('both pawn colors have room for a photo and hand luggage in the low front view',()=>studio(()=>{
  for(const style of styles)for(const index of [8,49]){
    const c=stage(style,index,true)
    try{
      for(const v of [12,13,14])for(const seed of [42,43])
        for(const t of [.128,.261,.357,.431,.552,.62,.763,.786,.873,.902]){
          const key=[style,index,v,seed,t].join(' ')
          c.draw(v,t,seed,.211)
          assert.ok(inside(c.lead,c.props.root)<.003,key+' prop')
          assert.ok(inside(c.lead,c.lead.root,true)<.003,key+' glove')
          assert.ok(outline(c.props.root).floor>=-.001,key+' sole')
        }
    }finally{c.dispose()}
  }
}))

test('the thermostat, crystals and crust keep their accents when the seed changes',()=>{
  for(const [variant,sound,mark] of [[12,'ironClick',.441],[13,'saltRain',.562],[14,'crustCrunch',.441]] as const){
    for(const seed of [0,1,42,43,3178])for(const ms of [427,1190,1850]){
      const spec={role:'p' as const,variant,distance:2,seed}
      const note=scoreMove(spec,ms).hits.find(h=>h.sound===sound&&Math.abs(gestureTime(seed,h.at*1000/ms)-mark)<.00001)
      assert.ok(note&&note.attack&&note.attack>0,sound)
      assert.ok(!scoreMove(spec,ms,false).hits.some(h=>h.sound===sound))
    }
  }
})
