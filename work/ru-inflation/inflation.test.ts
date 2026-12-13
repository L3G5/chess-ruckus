import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,Mesh,Vector3} from 'three'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,gap,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {inflationShot,isInflation} from './framing'
import {first,gone,hiccup,land,left,pull,rank,right,second,third,up} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'k',captured:'p',distance:1,encore:true,seed:43}
const sides=[-1,1] as const
const beats=[.117,up,.196,.214,first,.273,.303,second,.389,third,.447,rank,.487,.5,.516,pull,
  .537,.546,.56,.571,right,.607,.622,.639,left,.681,.703,.723,.741,.763,land,.845,hiccup,.951]
function close(a:number,b:number,delta=1e-6){
  assert.ok(Math.abs(a-b)<delta,[a,b,delta].join(' '))
}

test('I dub thee retains every original exchange and both extra readings for each cast',()=>{
  const clip=catalogue().find(c=>c.id==='kxp-encore')!
  assert.equal(captureName(spec),'I dub thee')
  assert.equal(clip.name,'I dub thee')
  assert.ok(clip.encore)
  close(actionTime(posterPose(clip),true),.5)
  const throne='I’ll swear it from the balcony!'
  const last={court:throne,festival:throne,medieval:'Whatever you land on is yours.',modern:'They’ve got a pump there too.'}
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,language:false,cheeky:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.k.p,...encoreReadings('kp',style)])
    assert.deepEqual(rows.map(r=>r.reply),[
      'Any longer, we’d have to pay you.','Sir Stop That Noise.','Then plug the hole!',
      'What’ll I steer with?!',last[style],
    ])
  }
})

test('Four 31-piece positions play the second K × P on a file, a rank and two diagonals',()=>{
  for(const [key,san,color] of [['reply','Kxg6','b'],['edge','Kxh5','w'],['centre','Kxe3','w'],['far','Kxf3','w']] as const){
    const {record,game}=reply(key)
    assert.equal(record.san,san)
    assert.equal(record.color,color)
    assert.equal(record.actors,31)
    const captures=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(captures.map(t=>[t.result.piece.role,t.result.captured?.role,t.encore,t.interlude]),
      [['k','p',false,false],['k','p',true,false]])
    const end=game.last(0)!,prior=game.turns.at(-2)
    const isolated=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'},record.positions)
    assert.equal(isolated.push(0,record.m,end.seed).encore,true)
    game.undo()
    assert.equal(game.last(0),prior)
    game.redo()
    assert.equal(game.last(0)?.seed,end.seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('Three impatient stamps, an oath, two swerves, and one last involuntary bounce',()=>{
  const heights=new Set<number>(),stretches=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,seed,style,cameraSide,photo:seed===43,distance:seed%2?1:Math.SQRT2}
    const a=(t:number)=>sampleMove(take,t),b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    for(const [high,low] of [[up,first],[.303,second],[.389,third]]){
      assert.ok(a(high).lift>a(low).lift+.2)
      assert.ok(a(low).stretch<.84&&a(low).blink===1)
    }
    assert.ok(b(first).stretch<b(second).stretch&&b(second).stretch<b(rank).stretch)
    assert.equal(glove(b(rank),opposite(cameraSide)).gesture,'open')
    assert.equal(b(.5).face,'smug')
    assert.equal(a(.5).face,'smug')
    assert.equal(b(pull).face,'shock')
    assert.ok(Math.hypot(b(left).forward!-b(right).forward!,b(left).side-b(right).side)>.58)
    assert.ok((b(right).yaw-b(left).yaw)*cameraSide<-.9)
    assert.ok(b(right).pitch<-.21&&b(left).pitch>.28)
    assert.ok(b(right).lift>1.22)
    assert.equal(a(.686).face,'scared')
    assert.equal(a(.686).right.gesture,'open')
    assert.equal(a(.686).left.gesture,'open')
    assert.equal(a(land).advance,1)
    close(a(land).lift,0)
    assert.equal(a(land).blink,1)
    assert.equal(a(.845).face,'smug')
    assert.equal(a(hiccup).face,'oops')
    assert.ok(a(hiccup).lift>.085)
    heights.add(b(right).lift)
    stretches.add(a(up).stretch)
    let scale=1,advance=0
    for(let k=0;k<=500;k++){
      const t=k/500,m=a(t),v=b(t)
      assert.ok(m.advance>=advance&&m.advance<=1)
      assert.ok(v.scale>=0&&v.scale<=scale)
      if(t<=.5)assert.equal(v.scale,1)
      if(t>=gone)assert.equal(v.scale,0)
      for(const pose of [m,v]){
        assert.ok(pose.lift>=0&&pose.lift<2)
        assert.ok(Math.abs(pose.lookX??0)<=1&&Math.abs(pose.lookY??0)<=1)
        assert.notEqual(pose.face,'kiss')
        assert.ok(pose.left.gesture!=='rude'&&pose.right.gesture!=='rude')
      }
      advance=m.advance
      scale=v.scale
    }
    for(const t of beats){
      close(actionTime(clockTime(t,true),true),t,.00001)
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      const victim=sampleVictim({...take,reduced:true},t)
      assert.deepEqual(victim,{...restPose(),scale:victim.scale})
    }
  }
  assert.equal(heights.size,4)
  assert.equal(stretches.size,4)
})

const part=(f:ReturnType<typeof setup>,name:string)=>f.props.root.getObjectByName(name) as Mesh

test('The bellows reach from the board to the plinth and each stroke swells the jacket',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,41,side===1,true,false,false,side===1)
    try{
      for(const t of [up,.191,first,.276,.303,second,.371,.389,third,rank,.5,pull]){
        f.pose(t)
        const base=part(f,'Pump foot'),pump=part(f,'Bellows')
        const [low,rim]=bounds(base),[bottom,top]=bounds(pump)
        assert.ok(low>=0&&low<=.005)
        close(rim,bottom,.01)
        close(top,bounds(f.lead.root)[0],.011)
        close(top,f.lead.root.position.y)
        assert.ok(base.visible&&pump.visible)
      }
      let diameter=0
      for(const t of [.225,.295,.383,.49]){
        f.pose(t)
        const chest=part(f,'Court dress')
        assert.ok(chest.visible)
        const [lo,hi]=bounds(chest,0)
        assert.ok(hi-lo>diameter+.078,[style,t,hi-lo,diameter].join(' '))
        diameter=hi-lo
        assert.equal(sampleVictim(f.spec,t).scale,1)
      }
      assert.ok(diameter>.825)
      f.pose(land)
      assert.equal(f.lead.root.position.length(),0)
    }finally{f.dispose()}
  }
}))

// Average a cross section, ignoring the duplicate seam point, to
// find the actual hose end after all its vertices have been bent.
function outlet(mesh:Mesh,tip:boolean){
  const p=mesh.geometry.attributes.position
  const start=tip?p.count-9:0
  const point=new Vector3(),sum=new Vector3()
  for(let i=start;i<start+8;i++)sum.add(point.fromBufferAttribute(p,i))
  return sum.multiplyScalar(1/8).applyMatrix4(mesh.matrixWorld)
}

test('The hose seats in the pump, the king grasps the valve and the air escapes through that socket',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const diagonal of [false,true]){
    const f=setup(style,side,43,side===-1,false,false,false,diagonal)
    try{
      for(const t of [.225,first,second,third,rank,.5,.518,pull,.54]){
        f.pose(t)
        const hose=part(f,'Air hose'),plug=part(f,'Quick release'),air=part(f,'Escaping air')
        assert.ok(hose.visible&&plug.visible&&!air.visible)
        const end=outlet(hose,true),socket=plug.localToWorld(new Vector3(0,0,.112))
        close(socket.distanceTo(end),0)
        const root=outlet(hose,false)
        close(root.y,.051)
        const base=part(f,'Pump foot').getWorldPosition(new Vector3())
        assert.ok(root.distanceTo(base)<.35)
        const anchor=air.getWorldPosition(new Vector3())
        const gap=anchor.distanceTo(plug.getWorldPosition(new Vector3()))
        if(t<=pull)assert.ok(gap<.016,[style,side,t,gap].join(' '))
        else assert.ok(gap>.075)
        if(t>=rank){
          const palm=f.lead.handAnchor(side).getWorldPosition(new Vector3())
          assert.ok(end.distanceTo(palm)<.094,[style,side,t,end.distanceTo(palm)].join(' '))
        }
      }
      f.pose(right)
      assert.equal(part(f,'Air hose').visible,false)
      assert.equal(part(f,'Quick release').visible,false)
      assert.equal(part(f,'Escaping air').visible,true)
    }finally{f.dispose()}
  }
}))

test('Reverse seeks and a change of seats reconstruct even the hose vertices from the clock',()=>studio(()=>{
  const f=setup('festival',-1,41,true,false,false,false,true)
  function view(t:number,reverse=false){
    f.pose(t,reverse)
    const list:Mesh[]=[]
    f.props.root.traverseVisible(o=>{if(o instanceof Mesh)list.push(o)})
    return list.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray(),
      hose:m.name==='Air hose'?Array.from(m.geometry.attributes.position.array):[]}))
  }
  try{
    const pumping=view(first),warrant=view(.5),air=view(right)
    assert.equal(pumping.length,5)
    assert.equal(warrant.length,6)
    assert.equal(air.length,5)
    assert.deepEqual(view(.87),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      assert.ok(view(.5).every(m=>!warrant.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    f.spec.cameraSide=1
    assert.notDeepEqual(view(.5),warrant)
    f.spec.cameraSide=-1
    assert.deepEqual(view(right,true),air)
    assert.deepEqual(view(.5,true),warrant)
    assert.deepEqual(view(first,true),pumping)
    let previous:Vector3|undefined
    for(let i=213;i<=558;i++){
      f.pose(i/1000,i%2===0)
      const end=outlet(part(f,'Air hose'),true)
      if(previous)assert.ok(end.distanceTo(previous)<.056,[i,end.distanceTo(previous)].join(' '))
      previous=end
    }
  }finally{f.dispose()}
}))

test('No part of the uniform, crown, bellows or gloves enters either portrait',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?44:41,false,side===-1,false,false,side===1)
    f.spec.photo=true
    const portraits=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const portrait of portraits)portrait.setPhoto('fixture')
    try{
      for(const t of beats){
        f.pose(t,t>rank)
        for(const portrait of portraits)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('Both flights and the king’s final stride clear densely occupied ranks, files and diagonals',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const lane of ['file','rank','diagonal']){
    const f=setup(style,side,side===1?44:43,side===-1,side===1,true,lane==='file',lane==='diagonal')
    try{
      assert.ok(f.crowd.children.length>=10)
      const neighbours=outline(f.crowd).parts.get('rule')!
      for(const t of [up,first,.303,second,third,.445,rank,.5,pull,.549,.57,right,.61,.634,left,.694,.715,.742,.766,land,hiccup]){
        f.pose(t)
        for(const [actor,root] of [[f.lead,f.lead.root],[f.partner,f.partner.root],[undefined,f.props.root]] as const){
          const trace=outline(root,actor,side)
          assert.ok(trace.floor>=-.001)
          for(const [label,cells] of trace.parts){
            const hits=overlap(cells,neighbours)
            assert.ok(hits<=2,[style,side,lane,t,label,hits].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('The lens rises with the pawn, returns to the king, and only opens for the intended encore',()=>{
  assert.ok(isInflation(spec))
  for(const patch of [{interlude:true},{encore:false},{reduced:true},{captured:'n' as const},{special:'drop' as const}]){
    assert.ok(!isInflation({...spec,...patch}))
  }
  const focus=new Vector3(1,.96,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [first,second,third,.5,pull,right,left,land,hiccup]){
    const [target,height,view,weight]=inflationShot(focus,3.54,angle,clockTime(t,slow),t)
    if(slow&&t===hiccup)assert.ok(weight>.8&&weight<1)
    else assert.equal(weight,1)
    if(t===right||t===left)assert.ok(target.y>1.15)
    if(t<=.5||t>=land)assert.ok(target.y<.85)
    assert.ok(height>3&&height<3.54)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.63)
  }
  assert.deepEqual(focus.toArray(),[1,.96,3])
  assert.equal(inflationShot(focus,3.54,angle,1,1)[3],0)
})

// The felt rim comes closest to the flanking pieces as the king
// passes between them. Compare their surfaces, including triangles
// between the sampled vertices, looking across the approach line.
test('The felt plinth clears both flanks at the narrowest diagonal crossing',()=>studio(()=>{
  for(const camera of sides)for(const far of [false,true]){
    const f=setup('festival',camera,41,true,far,true,false,true)
    const king=f.lead.root
    const plinth=king.children[0].children[0]
    try{
      for(const sign of sides){
        const flank=f.crowd.children.find(m=>Math.abs(m.position.x-sign/Math.SQRT2)<.02&&Math.abs(m.position.z+1/Math.SQRT2)<.02)!
        const cross=new Group()
        cross.rotation.y=-sign*Math.PI/2
        cross.position.x=-sign/Math.SQRT2
        for(let i=661;i<747;i+=2){
          f.pose(i/1000)
          cross.add(king,flank)
          cross.updateMatrixWorld(true)
          const {dist}=gap(plinth,flank)
          assert.ok(dist>.008,[camera,far,sign,i,dist].join(' '))
          f.crowd.add(flank)
          cross.remove(king)
        }
      }
    }finally{f.dispose()}
  }
}))
