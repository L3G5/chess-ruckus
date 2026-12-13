import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Triangle,Vector3} from 'three'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {flatpackShot,isFlatpack} from './framing'
import {setup} from './fixture'
import {echo,first,fold,grip,land,open,peek,pop,seat,second,shut,thread} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'r',captured:'r',distance:1,seed:43,encore:true}
const sides=[-1,1] as const
const near=(a:number,b:number,delta=1e-6)=>assert.ok(Math.abs(a-b)<delta,[a,b].join(' vs '))
const marks=[.123,.177,grip,.285,first,.381,second,.459,.479,pop,.519,.535,.556,open,.604,
  fold,.644,peek,.671,.689,shut,.721,.752,seat,.784,land,.83,echo,.885,.916,.943]

test('Flat-pack fortress keeps its five clean exchanges in every set and stops at the last peek',()=>{
  const clip=catalogue().find(c=>c.id==='rxr-encore')!
  assert.equal(captureName(spec),'Flat-pack fortress')
  assert.equal(clip.name,'Flat-pack fortress')
  assert.ok(clip.encore)
  near(actionTime(posterPose(clip),true),peek,.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,language:false,cheeky:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.r.r,...encoreReadings('rr',style)])
  }
})

test('Consecutive R × R captures keep the second performance through undo and redo',()=>{
  for(const [key,san,color] of [['reply','Rxb6','b'],['edge','Rxf3','w'],['centre','Rxe5','b'],['far','Rxg6','b']] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.color,color)
    assert.equal(record.san,san)
    const captures=game.turns.filter(turn=>turn.result.captured)
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'r')
      assert.equal(result.captured?.role,'r')
    }
    const before=game.last(0)!
    game.undo()
    assert.equal(game.last(0),captures[0])
    game.redo()
    assert.equal(game.last(0)?.seed,before.seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('Two stiff twists, one complete turn, a second peek and a matching squeak after the landing',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:1+2*(seed%4),crowded:seed%2===1,photo:seed===44}
    const a=(t:number)=>sampleMove(take,t)
    const b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    for(const turn of [first,second]){
      assert.equal(b(turn).blink,1)
      assert.ok(b(turn).stretch<.8)
      assert.ok(Math.abs(glove(a(turn),cameraSide).roll)>1.62)
    }
    assert.ok(b(.381).stretch>1.07)
    assert.ok(a(.556).headPitch<-.09&&a(.62).headPitch>(take.photo?.078:.25))
    assert.ok(b(.56).lift>.65&&b(.56).scale>.69)
    heights.add(b(.56).lift)
    assert.ok((b(open).yaw-b(pop).yaw)*-cameraSide>6)
    assert.ok(b(fold).lift<.05&&b(fold).stretch<.8)
    assert.ok(b(peek).lift>.2&&b(peek).stretch>1)
    assert.equal(b(peek).face,'scared')
    assert.equal(b(peek).left.gesture,'open')
    assert.equal(b(peek).right.gesture,'open')
    assert.equal(b(shut).scale,0)
    assert.ok(a(.745).lift>.63)
    near(a(seat).lift,.371)
    assert.equal(a(land).lift,0)
    assert.equal(a(land).advance,1)
    assert.ok(a(echo).stretch<.81&&a(echo).blink===1)
    if(!take.photo){
      assert.ok(a(echo).headYaw*cameraSide>1)
      assert.ok(a(.904).headPitch<-.25)
    }
    assert.equal(a(.922).face,'oops')
    let scale=1,advance=0
    for(let i=0;i<=500;i++){
      const t=i/500,lead=a(t),partner=b(t)
      assert.ok(lead.advance>=advance&&lead.advance<=1)
      assert.ok(partner.scale>=0&&partner.scale<=scale)
      assert.ok(lead.lift>=0&&partner.lift>=0)
      for(const pose of [lead,partner])assert.ok(Math.abs(pose.lookX??0)<=1&&Math.abs(pose.lookY??0)<=1)
      if(t<=.5)assert.equal(partner.scale,1)
      if(t>=.8)assert.equal(partner.scale,0)
      scale=partner.scale
      advance=lead.advance
    }
    for(const t of marks){
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      near(actionTime(clockTime(t,true),true),t,.00001)
    }
  }
  assert.equal(heights.size,4)
})

// Sample a knuckle against the actual triangles at its end of the screw.
// The two palm anchors alone would miss a gap if the model got shorter.
function contact(hand:Mesh,item:Mesh,guest:boolean){
  const h=hand.geometry.attributes.position,g=item.geometry.attributes.position
  const index=item.geometry.index!
  const relative=item.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const v=new Vector3(),q=new Vector3(),face=new Triangle()
  let best=1
  for(let i=0;i<h.count;i+=3){
    v.fromBufferAttribute(h,i).applyMatrix4(relative)
    if(guest?v.z>.519:v.z<.021)continue
    for(let j=0;j<index.count;j+=3){
      face.a.fromBufferAttribute(g,index.getX(j))
      if(guest?face.a.z<.388:face.a.z>.145)continue
      face.b.fromBufferAttribute(g,index.getX(j+1))
      face.c.fromBufferAttribute(g,index.getX(j+2))
      if(!face.getArea())continue
      face.closestPointToPoint(v,q)
      best=Math.min(best,q.distanceToSquared(v))
      if(best<.000025)return Math.sqrt(best)
    }
  }
  return Math.sqrt(best)
}

test('Both moving wrists stay on one screw until release. Only the repairer keeps it afterwards.',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo,false,photo?6:1)
    try{
      const lead=f.lead.handAnchor(side),guest=f.partner.handAnchor(opposite(side))
      for(const t of [.172,.206,.232,grip,.273,first,.381,second,.489,.497,pop,.553,open,peek,seat,land,echo]){
        f.pose(t,t>first)
        const screw=f.props.root.getObjectByName('Wing screw') as Mesh
        const base=screw.getWorldPosition(new Vector3())
        const end=screw.localToWorld(new Vector3(0,0,thread))
        assert.ok(screw.visible)
        if(t>=grip)near(lead.getWorldPosition(new Vector3()).distanceTo(base),0)
        const gap=guest.getWorldPosition(new Vector3()).distanceTo(end)
        if(t<=pop)near(gap,0,.001)
        if(t===first||t===second){
          assert.ok(screw.rotation.z*side>1.4)
          assert.ok(contact(guest,screw,true)<.01)
        }
        if(t===first||t===second||t===peek||t===echo)assert.ok(contact(lead,screw,false)<.01)
        if(t===.553||t===peek){
          assert.ok(gap>.24)
          assert.ok(end.y>base.y+.44)
        }
      }
    }finally{f.dispose()}
  }
}))

test('The customer lands inside the open carton. Both lids close before the repairer sits on the seam.',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,41,side===1,true,false,7)
    try{
      f.pose(open)
      const box=f.props.root.getObjectByName('Returns carton')!.parent!
      const flaps=box.children.filter(o=>o.name==='Carton flap')
      assert.equal(flaps.length,2)
      assert.ok(flaps.every(o=>o.rotation.x>0))
      assert.ok(bounds(f.partner.root)[0]>.63)
      for(const t of [.601,.614,fold,.63,peek,.667,.681]){
        f.pose(t,t>fold)
        assert.ok(box.visible)
        const foot=box.getWorldPosition(new Vector3())
        near(foot.length(),0)
        // Check the actual verts below the upper lip against the clear
        // space inside the four walls, including the portrait and arms.
        let count=0
        const v=new Vector3()
        const inverse=box.matrixWorld.clone().invert()
        f.partner.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const transform=inverse.clone().multiply(m.matrixWorld)
          const p=m.geometry.attributes.position
          for(let i=0;i<p.count;i++){
            v.fromBufferAttribute(p,i).applyMatrix4(transform)
            if(v.y>.348)continue
            count++
            assert.ok(Math.abs(v.x)<.35&&Math.abs(v.z)<.378&&v.y>.04)
          }
        })
        if(t===fold||t===peek)assert.ok(count>50)
      }
      f.pose(shut)
      assert.ok(!f.partner.root.visible)
      const edges=flaps.map(l=>l.localToWorld(new Vector3(0,.395,0)))
      near(edges[0].distanceTo(edges[1]),0)
      for(const t of [seat,.781,.786,.791]){
        f.pose(t)
        assert.ok(box.visible)
        const gap=bounds(f.lead.root)[0]-bounds(box)[1]
        assert.ok(gap>=0&&gap<.011,[style,t,gap].join(' '))
      }
      f.pose(land)
      assert.ok(!box.visible)
      near(f.lead.root.position.length(),0)
    }finally{f.dispose()}
  }
}))

test('Rewinding the lid, changing hands and switching routines never leave a duplicate or a stale prop',()=>studio(()=>{
  const f=setup('festival',-1,42,true,false,false,2)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const list:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
    return list.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const screw=frame(first),openBox=frame(peek),closed=frame(shut),away=frame(echo)
    assert.equal(screw.length,1)
    assert.equal(openBox.length,4)
    assert.equal(away.length,1)
    assert.equal(screw[0].id,away[0].id)
    assert.deepEqual(frame(.969),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      for(const t of [first,peek,echo])assert.ok(frame(t).every(m=>!openBox.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    f.spec.cameraSide=1
    assert.notDeepEqual(frame(first),screw)
    f.spec.cameraSide=-1
    assert.deepEqual(frame(echo,true),away)
    assert.deepEqual(frame(shut,true),closed)
    assert.deepEqual(frame(peek,true),openBox)
    assert.deepEqual(frame(first,true),screw)
    let last:Vector3|undefined
    for(let i=151;i<922;i++){
      f.pose(i/1000)
      const screw=f.props.root.getObjectByName('Wing screw')!
      const pt=screw.localToWorld(new Vector3(0,0,.49))
      if(last)assert.ok(last.distanceTo(pt)<.067,[i,last.distanceTo(pt)].join(' '))
      last=pt
    }
  }finally{f.dispose()}
}))

test('One or both rooks can wear portraits throughout the exchange',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?43:44,false,side===1,false)
    f.spec.photo=true
    const cast=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const portrait of cast)portrait.setPhoto('fixture')
    try{
      for(const t of marks){
        f.pose(t,t>pop)
        for(const portrait of cast)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The elbows and opening flaps clear a five-square file with eighteen neighbours',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?41:42,true,side===1,true,5,true)
    try{
      assert.equal(f.crowd.children.length,18)
      const ranks=outline(f.crowd,undefined,side,60,'ranks').parts.get('ranks')!
      for(const t of [.04,.06,.09,.123,grip,first,second,.531,open,fold,peek,shut,.753,seat,land,echo,.884]){
        f.pose(t)
        for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const trace=outline(root)
          assert.ok(trace.floor>=-.001)
          for(const cells of trace.parts.values()){
            const n=overlap(cells,ranks)
            assert.ok(n<=2,[style,side,t,n].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('The close-up catches the two twists and stays for the answering squeak at either speed',()=>{
  assert.ok(isFlatpack(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{captured:'n' as const},{special:'promotion' as const}]){
    assert.ok(!isFlatpack({...spec,...patch}))
  }
  const focus=new Vector3(1,.61,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [grip,first,second,open,peek,shut,seat,land,echo]){
    const [target,height,view,weight]=flatpackShot(focus,3.12,angle,clockTime(t,slow),t)
    assert.equal(weight,1)
    if(t===open||t===peek)assert.ok(target.y>.74)
    assert.ok(height>2.8&&height<3.12)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.69)
  }
  assert.deepEqual(focus.toArray(),[1,.61,3])
  assert.equal(flatpackShot(focus,3.12,angle,1,1)[3],0)
})
