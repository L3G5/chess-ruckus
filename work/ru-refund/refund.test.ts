import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {captureTranslations,encoreReadings} from '../russian-comedy/pairs'
import {catchAt,fortune,gone,imitate,interval,land,load,other,pennies,pluck,pop,seal,show,strike,takeoff} from './index'
import {isRefund,refundShot} from './framing'
import {setup} from './fixture'
import {reply} from './reply'

const spec:MoveSpec={role:'r',captured:'b',encore:true,seed:43,distance:1}
const seats=[-1,1] as const
const marks=[show,pluck,.27,.289,.314,strike,.353,.376,.399,.42,.431,imitate,pop,.482,.513,fortune,catchAt,load,takeoff,.65,.684,.713,gone,.742,land,seal,other,.91]
const near=(actual:number,expected:number,d=1e-6)=>assert.ok(Math.abs(actual-expected)<d,[actual,expected].join(' vs '))

// A raised hand alone could be waving from well outside the silhouette.
// Test its centre against the actual head in the pose used for the trick.
function besideEar(actor:Figure,side:-1|1,label:string){
  const centre=actor.handAnchor(side).getWorldPosition(new Vector3())
  const vertex=new Vector3()
  let gap=Infinity
  actor.head.traverseVisible(part=>{
    if(!(part instanceof Mesh))return
    const position=part.geometry.attributes.position
    for(let i=0;i<position.count;i++){
      vertex.fromBufferAttribute(position,i).applyMatrix4(part.matrixWorld)
      gap=Math.min(gap,centre.distanceToSquared(vertex))
    }
  })
  assert.ok(gap<.20**2,label+' hand to head '+Math.sqrt(gap))
}

test('The trick keeps the three numbered exchanges followed by the shared and company readings',()=>{
  const clip=catalogue().find(c=>c.id==='rxb-encore')!
  assert.equal(clip.name,'Empty your pockets')
  assert.equal(clip.name,captureName(spec))
  near(actionTime(posterPose(clip),true),fortune,.001)
  for(const style of styles)for(const language of [false,true]){
    const rows=scriptsFor(clip,{...defaults(),style,language,cheeky:false})
    assert.deepEqual(rows,[...encoreScripts.r.b,...encoreReadings('rb',style)])
    assert.deepEqual(rows.map(row=>row.reply),[
      'I’ve refunded every penny.','It’s a very guilty town.','By the listener.','From my ears. Another trick?',
      style==='medieval'?'Shake again. I hear wealth.':style==='modern'?'Yep. Bless all six of my aunts.':'Her train fare home. Keep going.',
    ])
    assert.equal(captureTranslations[rows[3].reply!],'Из ушей. Ещё фокус показать?')
  }
})

test('A second rook takes a second bishop in four legal openings, including after undo and redo',()=>{
  for(const [key,san,color] of [['reply','Rxg5','b'],['edge','Rxh6','b'],['rank','Rxf6','b'],['centre','Rxc5','w']] as const){
    const {record,game}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.san,san)
    assert.equal(record.color,color)
    const captures=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(captures.map(t=>[t.result.piece.role,t.result.captured!.role,t.encore,t.interlude]),
      [['r','b',false,false],['r','b',true,false]])
    const before=game.last(0)!
    game.undo()
    assert.equal(game.last(0)!.encore,false)
    game.redo()
    assert.equal(game.last(0)!.seed,before.seed)
    assert.equal(game.last(0)!.encore,true)
  }
})

test('The greedy customer copies the magician and plugs the two ears separately',()=>{
  const heights=new Map(styles.map(style=>[style,new Set<number>()]))
  for(const style of styles)for(const cameraSide of seats)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:1+2*(seed%4),crowded:seed%2===1,photo:seed===44}
    const a=(t:number)=>sampleMove(take,t)
    const b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(b(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.equal(b(show).left.gesture,'open')
    assert.equal(b(show).right.gesture,'open')
    const fist=glove(b(pluck),cameraSide)
    assert.equal(fist.gesture,'fist')
    assert.ok(fist.y>.29)
    assert.equal(glove(a(strike),cameraSide).gesture,'open')
    const imitation=glove(a(imitate),opposite(cameraSide))
    assert.equal(imitation.gesture,'fist')
    assert.ok(imitation.y>.236)
    assert.equal(a(fortune).face,'shock')
    assert.ok(a(fortune).lift>.12)
    assert.ok(b(fortune).lift>.11)
    heights.get(style)!.add(a(fortune).lift)
    assert.ok(b(catchAt).scale===1&&b(load).stretch<.91)
    assert.ok(b(.66).lift>.47&&b(.66).scale>.7)
    assert.equal(b(gone).scale,0)
    assert.equal(a(land).advance,1)
    assert.equal(a(land).lift,0)
    assert.equal(a(land).side,0)
    assert.equal(a(seal).blink,1)
    assert.equal(a(other).blink,1)
    assert.ok(glove(a(seal),cameraSide).y>glove(a(seal),opposite(cameraSide)).y+.055)
    for(const side of seats)assert.ok((glove(a(other),side).cup??0)<-1.3)
    let scale=1,advance=0
    for(let i=0;i<=400;i++){
      const t=i/400,rook=a(t),bishop=b(t)
      assert.ok(rook.advance>=advance&&rook.advance<=1)
      assert.ok(rook.lift>=0&&bishop.lift>=0)
      assert.ok(bishop.scale>=0&&bishop.scale<=scale)
      if(t<=.5)assert.equal(bishop.scale,1)
      if(t>=.8)assert.equal(bishop.scale,0)
      advance=rook.advance
      scale=bishop.scale
    }
    for(const t of marks){
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      near(actionTime(clockTime(t,true),true),t,.00001)
    }
  }
  for(const values of heights.values())assert.equal(values.size,4)
})

test('Three pennies fly from the bishop’s fist and land in a stack in the other player’s palm',()=>studio(()=>{
  for(const style of styles)for(const side of seats)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo,false,photo?5:1)
    const label=[style,side,photo].join(' ')
    const penny=(i:number)=>f.props.root.getObjectByName('Penny '+(i+1)) as Mesh
    const pad=new Vector3(),start=new Vector3(),top=new Vector3(),end=new Vector3()
    try{
      for(const i of pennies){
        const release=pluck+i*interval,contact=strike+i*interval
        f.pose(release)
        besideEar(f.partner,side,label+' penny '+i)
        const coin=penny(i)
        assert.ok(!coin.visible)
        f.pose(release+.004,true)
        coin.getWorldPosition(start)
        f.partner.handAnchor(side).getWorldPosition(pad)
        assert.ok(start.distanceTo(pad)<.1,label)
        f.pose((release+contact)*.5)
        coin.getWorldPosition(top)
        assert.ok(top.y>start.y+.116,label)
        f.pose(contact,true)
        coin.getWorldPosition(end)
        f.lead.handAnchor(side).getWorldPosition(pad)
        assert.ok(top.y>end.y+.213,label)
        assert.ok(Math.hypot(end.x-pad.x,end.z-pad.z)<.071,label)
        assert.ok(end.y>pad.y&&end.y<pad.y+.25,label)
        near(coin.getWorldScale(new Vector3()).x,.251)
      }
      const all=pennies.map(i=>penny(i).getWorldPosition(new Vector3()))
      for(const i of [1,2]){
        near(all[i].x,all[0].x)
        near(all[i].z,all[0].z)
        near(all[i].y-all[0].y,.049*i)
      }
      f.pose(pop)
      for(const i of pennies)assert.equal(penny(i).visible,false)
    }finally{f.dispose()}
  }
}))

test('The imitated trick costs one giant coin. The bishop hangs from the same point on its rim',()=>studio(()=>{
  for(const style of styles)for(const side of seats)for(const photo of [false,true]){
    const f=setup(style,side,photo?44:41,photo,side===1,false,photo?6:1)
    const label=[style,side,photo].join(' ')
    const tip=new Vector3(),centre=new Vector3(),scale=new Vector3()
    try{
      f.pose(imitate)
      besideEar(f.lead,opposite(side),label+' imitation')
      f.pose(pop+.003)
      const prize=f.props.root.getObjectByName('Jackpot') as Mesh
      assert.ok(prize.visible)
      f.lead.handAnchor(opposite(side)).getWorldPosition(tip)
      assert.ok(prize.getWorldPosition(centre).distanceTo(tip)<.096,label)
      let size=0
      for(let t=469;t<=560;t+=7){
        f.pose(t/1000)
        const value=prize.getWorldScale(scale).x
        assert.ok(value>=size)
        size=value
      }
      assert.ok(size>4*.251)
      assert.ok(prize.getObjectByName('Gleam')!.visible)
      assert.ok(prize.getWorldPosition(centre).y>1.65)
      const normal=new Vector3(0,0,1).transformDirection(prize.matrixWorld)
      assert.ok(normal.x*side>.76&&normal.y>0,label)
      for(const t of [catchAt,load,takeoff,.636,.65,.67,.687,.71]){
        f.pose(t,t===load)
        f.partner.handAnchor(side).getWorldPosition(tip)
        prize.worldToLocal(tip)
        near(tip.x,-side*.076)
        near(tip.y,-.488)
        near(tip.z,0)
        if(t===load){
          const [lo,hi]=bounds(f.partner.root)
          assert.ok(hi-lo<prize.getWorldScale(scale).x,label)
        }
      }
      f.pose(gone)
      assert.equal(f.partner.root.visible,false)
      f.pose(land)
      near(f.lead.root.position.length(),0)
      f.pose(seal)
      besideEar(f.lead,side,label+' first ear')
      f.pose(other)
      for(const ear of seats)besideEar(f.lead,ear,label+' second ear')
    }finally{f.dispose()}
  }
}))

test('Rewinding restores the coins and the last glint in either draw order',()=>studio(()=>{
  const f=setup('festival',-1,42,true,false,false,2)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const meshes:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)meshes.push(m)})
    return meshes.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const change=frame(.38),flash=frame(fortune),escape=frame(.675)
    assert.deepEqual(change.map(m=>m.name),['Penny 1','Penny 2','Penny 3'])
    assert.deepEqual(flash.map(m=>m.name),['Jackpot','Gleam'])
    assert.deepEqual(frame(gone),[])
    assert.deepEqual(frame(other),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      for(const t of [.38,fortune,.675])assert.ok(frame(t).every(m=>![...change,...flash].some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    assert.deepEqual(frame(.675,true),escape)
    assert.deepEqual(frame(fortune,true),flash)
    assert.deepEqual(frame(.38,true),change)
    const last=new Vector3(),point=new Vector3()
    for(let i=469;i<=717;i++){
      f.pose(i/1000)
      const prize=f.props.root.getObjectByName('Jackpot')!
      prize.getWorldPosition(point)
      if(i>469)assert.ok(last.distanceTo(point)<.047,[i,last.distanceTo(point)].join(' '))
      last.copy(point)
    }
  }finally{f.dispose()}
}))

test('The coin and the hands stay off one or two mounted photos in all four sets',()=>studio(()=>{
  for(const style of styles)for(const side of seats)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?43:44,false,side===1,false)
    f.spec.photo=true
    const portraits=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const actor of portraits)actor.setPhoto('fixture')
    try{
      for(const t of [...marks,.18,.24,.275,.343,.411,.436,.447,.459,.473,.551,.563,.635,.69,.735,.758,.841,.892,.945]){
        f.pose(t,t>fortune)
        for(const portrait of portraits)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('A six-square file leaves twenty neighbors clear of both actors and the money',()=>studio(()=>{
  for(const style of styles)for(const side of seats){
    const f=setup(style,side,side===1?41:42,true,side===1,true,6,true)
    try{
      const crowd=outline(f.crowd,undefined,side,60,'ranks').parts.get('ranks')!
      assert.equal(f.crowd.children.length,20)
      for(const t of [.06,.11,.158,.177,.194,pluck,.33,.42,.431,.442,imitate,.536,fortune,catchAt,.65,.738,land,other]){
        f.pose(t)
        if(t===fortune){
          const coin=f.props.root.getObjectByName('Jackpot')!
          const normal=new Vector3(0,0,1).transformDirection(coin.matrixWorld)
          assert.ok(normal.z*-side>.8,'The die should face the audience down the file')
        }
        for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const sample=outline(root)
          assert.ok(sample.floor>=-.001)
          for(const cells of sample.parts.values()){
            const pins=overlap(cells,crowd)
            assert.ok(pins<=2,[style,side,t,pins].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('The close-up makes room for the flying coin and waits for both ears',()=>{
  assert.ok(isRefund(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{role:'n' as const},{captured:'q' as const},{special:'promotion' as const}]){
    assert.ok(!isRefund({...spec,...patch}))
  }
  const focus=new Vector3(1,.61,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [.25,fortune,load,.65,land,seal,other]){
    const [target,height,view,weight]=refundShot(focus,3.12,angle,clockTime(t,slow),t)
    assert.equal(weight,1)
    if(t===fortune||t===.65)assert.ok(target.y>1.04)
    if(t===.65)assert.ok(height>3.3)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.74)
  }
  assert.deepEqual(focus.toArray(),[1,.61,3])
  assert.equal(refundShot(focus,3.12,angle,1,1)[3],0)
})
