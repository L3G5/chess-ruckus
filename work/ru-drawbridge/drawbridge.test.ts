import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {cellar,found,gone,kick,land,low,slam,tower,warn} from './index'

const take:MoveSpec={role:'n',captured:'r',distance:Math.sqrt(5),seed:41,encore:true}

test('The knight clears the L feet first and sends the toll keeper all the way down',()=>{
  assert.equal(captureName(take),'Drawbridge limbo')
  assert.notEqual(captureName({...take,encore:false}),captureName(take))
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const style of styles)for(const cameraSide of [-1,1] as const)for(const seed of [41,43,887]){
    const spec={...take,style,cameraSide,seed}
    const lead=(t:number)=>sampleMove(spec,t)
    const rook=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(lead(0),restPose())
    assert.deepEqual(lead(1),restPose(1))
    assert.equal(rook(tower).face,'smug')
    assert.equal(glove(rook(tower),opposite(cameraSide)).gesture,'point')
    assert.equal(lead(warn).face,'scared')
    assert.ok(lead(low).pitch<-1.18&&lead(kick).pitch<-1.46)
    assert.ok(lead(kick).lift>lead(low).lift+.16)
    assert.equal(lead(kick).blink,1)
    assert.equal(rook(slam).face,'shock')
    assert.equal(rook(slam).left.gesture,'open')
    assert.equal(rook(slam).right.gesture,'open')
    assert.ok(rook(slam).lift>1.5)
    assert.equal(rook(cellar).lift,0)
    assert.ok(rook(cellar).stretch<.7)
    assert.equal(rook(gone).scale,0)
    assert.equal(lead(land).lift,0)
    assert.equal(lead(land).advance,1)
    assert.equal(lead(found).face,'smile')
    assert.ok(glove(lead(found),cameraSide).y>glove(lead(land),cameraSide).y+.14)
    let advance=0,size=1
    for(let i=0;i<=500;i++){
      const t=i/500,a=lead(t),b=rook(t)
      assert.ok(a.advance>=advance&&a.advance-advance<.011)
      assert.ok(b.scale<=size)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>1.2)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      advance=a.advance
      size=b.scale
    }
    for(const t of [tower,warn,low,kick,slam,cellar,land,found]){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
  }
  assert.notEqual(sampleMove(take,kick).lift,sampleMove({...take,seed:42},kick).lift)
  assert.notEqual(sampleVictim(take,tower).lift,sampleVictim({...take,seed:42},tower).lift)
})

// The shoe must reach the wood between the hinges and the end cap.
// Project its actual vertices into the moving planks' coordinates.
function toeGap(shoe:Mesh,deck:Mesh){
  const v=new Vector3()
  const transform=deck.matrixWorld.clone().invert().multiply(shoe.matrixWorld)
  let max=-Infinity
  const a=shoe.geometry.attributes.position
  for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(transform)
    if(Math.abs(v.x)<.32&&v.z<-.08&&v.z>-1.1)max=Math.max(max,v.y)
  }
  return -.049-max
}

test('Both ends of the rope stay attached and the upturned shoe kicks the planks',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const f=setup(style,side,photo?43:42,photo,photo,false)
    f.spec.propSide=opposite(side)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=[style,side,photo].join(' ')
    try{
      for(const t of [tower,warn,.387,.414,low,.48,.496,kick,.537,slam,.607,.641]){
        f.pose(t,t>=low)
        const fort=part('Cellar'),deck=part('Drawbridge')
        const rope=part('Windlass')
        const [bottom,top]=bounds(fort)
        assert.ok(Math.abs(bottom)<.0001,label+' tower on floor')
        assert.ok(Math.abs(top-f.partner.root.position.y)<.0001,label+' rook on tower')
        if(t===tower||t===slam)assert.ok(deck.rotation.x>1.42)
        if(t===low)assert.ok(deck.rotation.x<.66)
        if(t>=.387&&t<=.537){
          // The plinth can touch the underside only through the shoe.
          // Include the thicker rails and the raised cap by the free end.
          const v=new Vector3(),back=deck.matrixWorld.clone().invert()
          let gap=Infinity
          f.lead.root.traverseVisible(m=>{
            if(!(m instanceof Mesh))return
            const matrix=back.clone().multiply(m.matrixWorld)
            const a=m.geometry.attributes.position
            for(let i=0;i<a.count;i++){
              v.fromBufferAttribute(a,i).applyMatrix4(matrix)
              if(Math.abs(v.x)>.388||v.z>0||v.z< -1.24)continue
              const depth=v.z< -1.112?.075:Math.abs(v.x)>.326?.062:.049
              gap=Math.min(gap,-v.y-depth)
            }
          })
          assert.ok(gap>.008,label+' torso, hands and head '+t+' '+gap)
        }
        if(t>=low&&t<=.537){
          const shoe=part('Golden horseshoe')
          const gap=toeGap(shoe,deck)
          if(t===kick)assert.ok(gap>=-.003&&gap<.011,label+' toe gap '+gap)
          else assert.ok(gap>.017,label+' free shoe '+gap)
        }
        if(t<=kick){
          const handle=new Vector3(0,1,0).applyMatrix4(rope.matrixWorld)
          const grip=f.partner.handAnchor(side).getWorldPosition(new Vector3())
          assert.ok(rope.visible&&handle.distanceTo(grip)<.11,label+' grip')
          const eye=new Vector3(-side*.329,.042,-1.035).applyMatrix4(deck.matrixWorld)
          assert.ok(rope.getWorldPosition(new Vector3()).distanceTo(eye)<.00001,label+' eye')
        }
        if(t>=slam)assert.ok(!rope.visible)
      }
    }finally{f.dispose()}
  }
}))

test('The key leaves the lock, crosses to the near fist and stays there after landing',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const){
    const f=setup(style,side,42,false,false,false)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    try{
      f.pose(slam)
      const key=part('Cellar key')
      const lock=new Vector3(.395*side,.403,0).applyMatrix4(part('Cellar').matrixWorld)
      assert.ok(lock.distanceTo(key.getWorldPosition(new Vector3()))<.275)
      f.pose(.618,true)
      assert.ok(key.getWorldPosition(new Vector3()).y>lock.y+.86)
      for(const t of [.659,cellar,land,found]){
        f.pose(t)
        const hand=f.lead.handAnchor(side).getWorldPosition(new Vector3())
        const position=key.getWorldPosition(new Vector3())
        assert.ok(position.distanceTo(hand)<.126)
        assert.ok(key.visible)
        if(t===found){
          assert.ok(bounds(key)[1]>bounds(f.lead.head)[1]+.07)
          assert.ok(bounds(f.lead.root)[0]>-.001)
        }
      }
    }finally{f.dispose()}
  }
}))

test('The lock and key rewind after another take, reduced motion or a new portrait',()=>studio(()=>{
  for(const side of [-1,1] as const)for(const style of styles){
    const f=setup(style,side,side===1?41:43,false,false,false)
    const visible=()=>{
      const list:Mesh[]=[]
      f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
      return list
    }
    const matrices=()=>visible().map(m=>m.matrixWorld.toArray())
    try{
      for(const t of [kick,.615,found]){
        f.pose(t)
        const original=matrices()
        assert.ok(original.length&&original.length<=5)
        const names=visible().map(m=>m.name)
        f.pose(.977)
        assert.deepEqual(visible(),[])
        f.pose(t,true)
        assert.deepEqual(matrices(),original)
        for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
          Object.assign(f.spec,patch)
          f.pose(t)
          assert.ok(visible().every(m=>!names.includes(m.name)))
          Object.assign(f.spec,{encore:true,interlude:false,reduced:false,special:undefined})
          f.pose(t)
          assert.deepEqual(matrices(),original)
        }
      }
      for(const target of [f.lead,f.partner]){
        target.setPhoto('single portrait')
        f.spec.photo=true
        for(const t of [.143,.195,tower,warn,.415,low,kick,slam,.623,.645,.653,.668,.686,land,.824,found]){
          f.pose(t,t<.5)
          if(!target.root.visible)continue
          for(const other of [f.props.root,f.lead.root,f.partner.root]){
            const d=inside(target,other,other===target.root)
            assert.ok(d<.002,[style,side,target.piece.role,t,d].join(' '))
          }
        }
        target.setPhoto()
        f.spec.photo=false
      }
    }finally{f.dispose()}
  }
}))
