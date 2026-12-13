import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {gestureTime,mirror,opposite} from '../choreography/motion'
import {scoreMove} from '../foley/score'
import {inside,outline} from '../ru-angle/contact'
import {stage,styles,studio} from './model'
import {crossRing,cupSafe,onRing,saucerHit} from './bishops'
import {gap} from './gaps'

test('the bubble changes ends twice before returning to centre',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,2,false)
    const read=(t:number)=>{
      c.draw(12,t,seed)
      const level=c.locate('Spirit level')
      const bubble=c.center('Bubble').applyMatrix4(level.parent!.matrixWorld.clone().invert())
      return [bubble.y,c.center('Far roller').y-c.center('Near roller').y]
    }
    try{
      const a=read(.235),b=read(.53),last=read(.728)
      for(const [bubble,tilt] of [a,b,last])assert.ok(tilt*bubble>.006,[style,seed,bubble,tilt].join(' '))
      assert.ok(a[0]*b[0]<0&&b[0]*last[0]<0)
      assert.ok(Math.abs(read(.854)[0])<.002)
    }finally{c.dispose()}
  }
}))

test('the first catch is rim down and the second one is foot down',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,61,false)
    const at=(t:number)=>{
      c.draw(13,t,seed)
      const tray=c.locate('Saucer').matrixWorld.clone().invert()
      const cup=c.locate('Teacup')
      const foot=new Vector3().setFromMatrixPosition(cup.matrixWorld).applyMatrix4(tray)
      const rim=new Vector3(0,.136,0).applyMatrix4(cup.matrixWorld).applyMatrix4(tray)
      return [foot.y,rim.y]
    }
    try{
      const inverted=at(saucerHit),upright=at(cupSafe)
      assert.ok(inverted[0]>.15&&inverted[1]>.02&&inverted[1]<.027)
      assert.ok(upright[0]>.02&&upright[0]<.024&&upright[1]>.15)
      assert.ok(Math.min(...at(.426))>.44)
      assert.ok(Math.min(...at(.681))>.5)
      assert.deepEqual(at(saucerHit),inverted)
    }finally{c.dispose()}
  }
}))

test('both tips of the moustache pass through the opening in the hoop',()=>studio(()=>{
  const p=new Vector3()
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,58,true)
    const distance=(t:number)=>{
      c.draw(14,t,seed)
      const inverse=c.locate('Circus hoop').matrixWorld.clone().invert()
      for(const name of ['Left curl','Right curl']){
        const o=c.locate(name)
        const path=inverse.clone().multiply(o.matrixWorld)
        const attr=o.geometry.getAttribute('position')
        for(let j=0;j<attr.count;j++){
          p.fromBufferAttribute(attr,j).applyMatrix4(path)
          if(Math.abs(p.y)<.028)assert.ok(Math.hypot(p.x,p.z)<.201,style+' '+t+' '+p.toArray())
        }
      }
      return c.center('Left curl').applyMatrix4(inverse).y
    }
    try{
      assert.ok(distance(.563)>.4)
      assert.ok(distance(onRing)<-.23)
      for(let i=0;i<=12;i++)distance(.663+.003*i)
      assert.ok(Math.abs(distance(crossRing))<.006)
    }finally{c.dispose()}
  }
}))

test('the travelling bishop has handles for the rollers and the hoop even when the grip opens',()=>studio(()=>{
  for(const style of styles)for(const index of [2,61]){
    const c=stage(style,index,true)
    try{
      for(const seed of [42,43])for(const v of [12,13,14])for(const t of [.192,.258,.383,.517,.63,.685,.716,.815,.849]){
        const key=[style,index,v,seed,t].join(' ')
        c.draw(v,t,seed,.211)
        assert.ok(inside(c.lead,c.props.root)<.003,key+' prop')
        assert.ok(inside(c.lead,c.lead.root,true)<.003,key+' glove')
        assert.ok(outline(c.props.root).floor>=-.001,key+' floor')
        const touches=(name:string,side:1|-1)=>{
          const g=gap(c.locate(name),c.lead.handAnchor(side))
          assert.ok(g<=9,key+' '+name+' gap '+g)
        }
        if(v===12){touches('Near grip',-1);touches('Far grip',1)}
        if(v===13)touches('Saucer',mirror(seed))
        if(v===14){touches('Red comb',mirror(seed));touches('Hoop grip',opposite(mirror(seed)))}
      }
    }finally{c.dispose()}
  }
}))

test('paper, china and the circus keep time on the moving bishop’s clock',()=>{
  for(const [variant,sound,mark] of [[12,'vial',.841],[13,'teaRim',saucerHit],[13,'teaFoot',cupSafe],
    [14,'combTeeth',.224],[14,'glint',crossRing]] as const){
    for(const seed of [0,1,42,43,3178])for(const ms of [442,1190,1850]){
      const spec={role:'b' as const,variant,distance:Math.SQRT2,seed}
      const note=scoreMove(spec,ms).hits.find(h=>h.sound===sound&&Math.abs(gestureTime(seed,h.at*1000/ms)-mark)<.00001)
      assert.ok(note&&note.attack&&note.attack>0,sound)
      assert.ok(!scoreMove(spec,ms,false).hits.some(h=>h.sound===sound))
    }
  }
})
