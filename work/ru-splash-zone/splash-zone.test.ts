import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {defaults} from '../../src/game/options'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove} from '../choreography/motion'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {inside} from '../ru-angle/contact'
import {setup} from './fixture'
import {reply} from './reply'
import {check,clink,crest,crush,first,full,gone,land,lift,open,second,toss} from './index'
import {isSplashZone,splashPath} from './framing'
import {lessonRoom,lessonShot} from '../ru-flying-lesson/framing'

const spec:MoveSpec={role:'n',captured:'b',distance:Math.sqrt(5),seed:53,encore:true}
const marks=[lift,open,first,.342,second,full,toss,.491,.522,clink,crush,crest,.648,gone,land,.802,check]
const sides=[-1,1] as const

test('The knight shakes twice, flicks off the ice, recoils and checks the other ear',()=>{
  assert.equal(captureName(spec),'Splash zone')
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,53,7211]){
    const take={...spec,style,cameraSide,seed,photo:seed===42,crowded:seed===53}
    const knight=(t:number)=>sampleMove(take,t)
    const bishop=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(knight(0),restPose())
    assert.deepEqual(knight(1),restPose(1))
    heights.add(knight(first).lift)
    assert.ok(knight(first).headYaw*knight(.342).headYaw<0)
    assert.ok(knight(.342).headYaw*knight(second).headYaw<0)
    assert.equal(knight(toss).blink,1)
    assert.equal(bishop(full).face,'smug')
    assert.equal(bishop(clink).face,'shock')
    assert.ok(bishop(clink).stretch>bishop(crush).stretch+.36)
    assert.ok(bishop(crest).lift>bishop(crush).lift+.12)
    assert.equal(bishop(crush).blink,1)
    assert.equal(bishop(crest).blink,0)
    assert.ok(bishop(crest).left.z<bishop(full).left.z-.11)
    assert.equal(knight(crest).face,'shock')
    assert.equal(bishop(gone).scale,0)
    assert.equal(knight(land).lift,0)
    assert.equal(knight(land).advance,1)
    assert.equal(knight(land).side,0)
    assert.equal(glove(knight(check),cameraSide).gesture,'open')
    assert.ok(knight(check).headYaw*cameraSide>.35)
    let size=1,x=0
    for(let i=0;i<=600;i++){
      const t=i/600,a=knight(t),b=bishop(t)
      assert.ok(a.advance>=x&&b.scale<=size)
      assert.ok(a.lift>=0&&a.lift<2&&b.lift>=0&&b.lift<.26)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>1.2,'clearance '+t+' '+a.lift)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      size=b.scale
      x=a.advance
    }
    for(const t of marks){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
  }
  assert.equal(heights.size,4)
})

test('The upturned hat follows both palms and the ice displaces the water at its centre',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=style+' '+side+' '+photo
    try{
      f.pose(.205)
      const brim=part('Upturned brim'),bottom=part('Opera hat')
      const crown=part('Folding crown'),water=part('Full to the brim')
      const cube=part('One ice cube'),sheet=part('Overflow'),refill=part('One for the road')
      const packed=crown.scale.y
      assert.ok(!water.visible&&!cube.visible&&!sheet.visible&&!refill.visible)
      for(const t of [open,first,second,full,.51,clink,crush,crest,.65]){
        f.pose(t,t>full)
        assert.ok(brim.visible&&bottom.visible)
        for(const s of sides){
          const hand=f.partner.handAnchor(s).getWorldPosition(new Vector3())
          const grip=new Vector3(s*.45,-.074,0).applyMatrix4(bottom.matrixWorld)
          assert.ok(hand.distanceTo(grip)<.026,label+' palm '+t+' '+hand.distanceTo(grip))
        }
        const base=new Vector3(0,-.044,0).applyMatrix4(bottom.matrixWorld)
        assert.ok(base.y>bounds(f.partner.head)[1],label+' hat '+t)
        if(t<=clink)assert.ok(crown.scale.y>4*packed)
        if(t===full){
          assert.ok(water.visible&&!cube.visible)
          assert.ok(bounds(water)[1]>bounds(brim)[1])
        }
        if(t===.51){
          assert.ok(cube.visible&&!sheet.visible)
          assert.ok(bounds(cube)[0]>bounds(water)[1]+.27)
          assert.ok(cube.position.z<-.42&&cube.position.z>f.lead.root.position.z+.46)
        }
        if(t===clink){
          const centre=brim.getWorldPosition(new Vector3())
          assert.ok(Math.hypot(cube.position.x-centre.x,cube.position.z-centre.z)<1e-6)
          assert.ok(bounds(cube)[0]<bounds(water)[1])
        }
        if(t===crush)assert.ok(crown.scale.y<packed)
        if(t===crest){
          assert.ok(!water.visible&&sheet.visible)
          assert.ok(bounds(sheet)[1]>bounds(brim)[1]+.59)
          const [left,right]=bounds(sheet,0)
          assert.ok(right-left>1.16)
        }
      }
      f.pose(land)
      assert.ok(!f.partner.root.visible)
      assert.ok(f.lead.root.position.length()<1e-6&&Math.abs(bounds(f.lead.root)[0])<.011)
      f.pose(check)
      const palm=f.lead.handAnchor(side).getWorldPosition(new Vector3())
      const chip=refill.getWorldPosition(new Vector3())
      assert.ok(refill.visible&&chip.y>palm.y+.101&&chip.distanceTo(palm)<.21)
    }finally{f.dispose()}
  }
}))

test('A rewind reproduces the same droplets, curved sheet, normals and geometry',()=>studio(()=>{
  const f=setup('festival',1,42,true,true)
  const names=['Mane spray','Opera hat','Overflow','One ice cube','One for the road']
  const visible=()=>{
    const all:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)all.push(m)})
    return all
  }
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return visible().map(m=>{
      const data=m.name==='Overflow'?['position','normal'].flatMap(k=>[...m.geometry.attributes[k].array]):[]
      return [m.name,m.geometry.uuid,...m.matrixWorld.toArray(),...data]
    })
  }
  try{
    const rain=frame(.327)
    assert.ok(rain.filter(([name])=>name==='Mane spray').length>=4)
    const splash=frame(crest)
    const at=splash.find(([name])=>name==='Overflow')!
    assert.ok(at.length>4000)
    assert.ok(at.slice(2).every(Number.isFinite))
    assert.ok(splash.length<=15)
    const settling=frame(.644).find(([name])=>name==='Overflow')!
    assert.equal(at[1],settling[1])
    assert.notDeepEqual(at.slice(18),settling.slice(18))
    assert.deepEqual(frame(gone),[])
    const last=frame(check)
    assert.deepEqual(last.map(([name])=>name),['One for the road'])
    assert.deepEqual(frame(.975),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const old={...f.spec}
      Object.assign(f.spec,patch)
      for(const t of [second,crest,check]){
        frame(t)
        assert.ok(visible().every(m=>!names.includes(m.name)))
      }
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},old)
    }
    assert.deepEqual(frame(check,true),last)
    assert.deepEqual(frame(crest,true),splash)
    assert.deepEqual(frame(.327,true),rain)
  }finally{f.dispose()}
}))

test('A portrait on either actor clears the spray, both cubes and raised hands',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1)
    const portrait=f[owner]
    portrait.setPhoto('single portrait')
    f.spec.photo=true
    try{
      for(const t of [...marks,.468,.487,.611,.658,.826]){
        f.pose(t,t>clink)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(portrait,target,target===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The original clip keeps its five readings per set and holds on the splash',()=>{
  const clip=catalogue().find(c=>c.id==='nxb-encore')!
  assert.equal(clip.name,'Splash zone')
  assert.ok(Math.abs(actionTime(posterPose(clip),true)-crest)<.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.n.b,...encoreReadings('nb',style)])
  }
})

test('The high shot frames the first shake and the palm without moving the whole board',()=>{
  assert.ok(isSplashZone(spec))
  for(const patch of [{encore:false},{captured:'n' as const},{interlude:true},{reduced:true},{special:'promotion' as const}]){
    assert.ok(!isSplashZone({...spec,...patch}))
  }
  const stage={view:{zoom:1,yaw:0,elevation:.91},height:340,where:(file:number,y=0)=>({x:0,y:file*44-y*16})}
  assert.ok(lessonRoom(stage,4,1)>.045)
  assert.equal(lessonRoom(stage,4,5),0)
  stage.view.zoom=1.2
  assert.equal(lessonRoom(stage,4,1),0)
  const at=new Vector3(2,1.14,-3),angle={yaw:.47,elevation:.96}
  const [focus,height,view,weight]=lessonShot(at,3.82,angle,clockTime(first,true),first)
  assert.ok(focus.y>1.35&&height>3.82)
  assert.ok(view.elevation<angle.elevation&&view.yaw===angle.yaw)
  assert.ok(weight>.93)
  assert.deepEqual(at.toArray(),[2,1.14,-3])
  assert.ok(lessonShot(at,3.82,angle,clockTime(check,true),check)[3]>.8)
  for(const t of [0,1])assert.equal(lessonShot(at,3.82,angle,t,t)[3],0)
})

test('Caption marks cover the ice, brim and spray from both knight diagonals',()=>studio(()=>{
  const point=new Vector3()
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,53,false,false,false)
    try{
      for(const bearing of [Math.atan(.5),Math.atan(2),Math.PI-Math.atan(2),Math.PI-Math.atan(.5)]){
        // Project in square units, with the capture square at the origin.
        const ca=Math.cos(bearing*side),sa=Math.sin(bearing*side)
        const project=({x,y,z}:Vector3)=>[x*ca-z*sa,y*Math.cos(.854)-Math.sin(.854)*(z*ca+x*sa)]
        const path=splashPath.map(([u,y,x=0,z=0])=>project(new Vector3(x,y,z-spec.distance*(1-u))))
        for(const t of [open,.326,second,.487,.51,.53,clink,crush,.61,crest,.645]){
          f.pose(t)
          f.props.root.traverseVisible(m=>{
            if(!(m instanceof Mesh)||!['Mane spray','One ice cube','Overflow','Upturned brim'].includes(m.name))return
            const v=m.geometry.attributes.position
            for(let i=0;i<v.count;i+=6){
              const [x,y]=project(point.fromBufferAttribute(v,i).applyMatrix4(m.matrixWorld))
              if(!path.some(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y))<=.65))
                assert.fail([style,side,t,m.name,bearing,x,y].join(' '))
            }
          })
        }
      }
    }finally{f.dispose()}
  }
}))

test('Black takes on g4 in the second of three consecutive legal knight captures of bishops',()=>{
  const {game,record}=reply()
  assert.equal(record.actors,31)
  assert.equal(record.san,'Nxg4')
  assert.equal(record.color,'b')
  const captures=game.turns.slice(-3)
  assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false],[false,true]])
  for(const {result} of captures){
    assert.equal(result.piece.role,'n')
    assert.equal(result.captured?.role,'b')
  }
  const name=()=>captureName({...spec,encore:game.last(0)?.encore,interlude:game.last(0)?.interlude})
  assert.equal(name(),'Steam room secrets')
  game.undo()
  assert.equal(name(),'Splash zone')
  game.undo()
  assert.equal(name(),'Bless the round')
  game.redo()
  assert.equal(name(),'Splash zone')
  game.redo()
  assert.equal(name(),'Steam room secrets')
  const edge=reply(true)
  assert.equal(edge.record.actors,32)
  assert.equal(edge.record.san,'Nxc8')
  assert.ok(edge.game.last(0)?.encore)
})
