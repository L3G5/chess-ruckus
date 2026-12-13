import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Triangle,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {availableClips,clipFromTurn,scriptsFor} from '../../src/library/catalogue'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {isLaunchWindow} from './framing'
import {bonk,catchAt,extra,gone,land,launch,offer,open,throwAt,wind} from './index'
import {halfHeight} from './paper'
import {reply} from './reply'

const scene:MoveSpec={role:'b',captured:'r',encore:true,distance:Math.SQRT2,seed:47}
const sides=[-1,1] as const
const times=[offer,wind,throwAt,launch,.479,bonk,.545,.589,.621,catchAt,.709,gone,open,land,.82,extra,.9]
const point=(m:Object3D,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(m.matrixWorld)
const close=(x:number,y:number,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon,x+' should be close to '+y)

test('Two fianchettos produce two different B × R captures with the same seed',()=>{
  const {game,record}=reply()
  assert.equal(record.san,'Bxa1')
  assert.equal(record.actors,31)
  assert.deepEqual(game.turns.slice(-2).map(t=>[t.result.san,t.seed,t.encore,t.interlude]),
    [['Bxa8',47,false,false],['Bxa1',47,true,false]])
  const opts=defaults(),library=availableClips(opts)
  const clip=()=>clipFromTurn(game.last(0)!,opts,library)!
  const launch=clip()
  assert.equal(launch.id,'bxr-encore')
  assert.equal(launch.name,'Launch window')
  for(const style of styles){
    assert.deepEqual(scriptsFor(launch,{...opts,style}),[...encoreScripts.b.r,...encoreReadings('br',style)])
  }
  game.undo()
  assert.equal(clip().name,'The walls have ears')
  game.redo()
  assert.equal(clip(),launch)
  assert.equal(captureName({...scene,interlude:true}),'The upstairs neighbors')
})

test('The rook asks twice, braces for delivery and takes the whole floor up with it',()=>{
  const heights=new Set()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44,47]){
    const spec={...scene,style,cameraSide,seed,distance:(1+seed%7)*Math.SQRT2}
    const a=(t:number)=>sampleMove(spec,t),b=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.equal(b(offer).face,'smug')
    assert.equal(glove(b(offer),cameraSide).gesture,'point')
    for(const t of [.203,.288])assert.ok(glove(b(t),cameraSide).y>glove(b(.247),cameraSide).y)
    assert.equal(a(wind).face,'smug')
    assert.equal(b(throwAt).blink,1)
    assert.ok(b(throwAt).stretch<.84&&b(.458).stretch>1.17)
    assert.ok(b(bonk).lift>1.3&&b(bonk).lookY!<0)
    assert.ok(b(.619).lift>b(bonk).lift+.42)
    assert.equal(b(gone).scale,0)
    assert.equal(a(catchAt).blink,1)
    assert.equal(a(land).advance,1)
    assert.equal(a(land).lift,0)
    assert.equal(a(land).side,0)
    assert.equal(a(extra).face,'shock')
    heights.add(b(bonk).lift)
    let progress=0,scale=1
    for(let i=0;i<=400;i++){
      const t=i/400,arriving=a(t),leaving=b(t)
      assert.ok(arriving.advance>=progress&&scale>=leaving.scale)
      if(t<=.5)assert.equal(leaving.scale,1)
      if(t>=.8)assert.equal(leaving.scale,0)
      for(const p of [arriving,leaving]){
        assert.ok(p.lift>=0&&p.lift<2.72)
        assert.ok(p.face!=='kiss'&&p.left.gesture!=='rude'&&p.right.gesture!=='rude')
      }
      scale=leaving.scale
      progress=arriving.advance
    }
    for(const t of times){
      close(actionTime(clockTime(t,true),true),t,1e-5)
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
  }
  assert.equal(heights.size,5)
  close(actionTime(.908,true),.855,.001)
})

// Find the nearest actual costume triangle to the centre of the rolled
// paper's upper rim. Some costume vertices coincide at the poles.
function clearance(target:Vector3,root:Object3D){
  const triangle=new Triangle(),hit=new Vector3()
  const vertices=[triangle.a,triangle.b,triangle.c]
  let distance=Infinity
  root.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return
    const {index,attributes:{position}}=mesh.geometry
    for(let i=0;i<(index?.count??position.count);i+=3){
      for(let k=0;k<3;k++)vertices[k].fromBufferAttribute(position,index?index.getX(i+k):i+k)
        .applyMatrix4(mesh.matrixWorld)
      triangle.closestPointToPoint(target,hit)
      const gap=hit.distanceTo(target)
      if(gap<distance)distance=gap
    }
  })
  return distance
}

test('A single rolled paper strikes the underside of the plinth and turns over on the return',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?44:41,photo,!photo)
    try{
      f.pose(offer,true)
      const m=f.props.root.getObjectByName('Late edition') as Mesh
      const rim=()=>point(m,0,halfHeight)
      const palm=(s:typeof side)=>point(f.lead.handAnchor(s))
      for(const t of [offer,wind,throwAt]){
        f.pose(t)
        assert.ok(point(m,0,-.2).distanceTo(palm(side))<.149,[style,side,t].join(' '))
      }
      f.pose(bonk,true)
      const gap=clearance(rim(),f.partner.root)
      assert.ok(gap>=0&&gap<.01,[style,side,photo,gap].join(' '))
      close(Math.hypot(rim().x,rim().z),Math.hypot(.178,.084))
      assert.ok(side*rim().x>0)
      assert.ok(rim().y>point(m).y+.19)
      f.pose(.589)
      assert.ok(rim().y<point(m).y-.17)
      f.pose(catchAt)
      assert.ok(rim().y>point(m).y+.21)
      for(const s of sides)assert.ok(point(m,s*.081,0,-.012).distanceTo(palm(s))<.146)
      for(const t of [open,land,extra]){
        f.pose(t)
        for(const s of sides)assert.ok(point(m,s*.385,0,-.043).distanceTo(palm(s))<.078)
        assert.ok(bounds(m)[0]>=0)
      }
      f.pose(land)
      assert.ok(bounds(f.lead.root)[0]<.01)
      assert.ok(!f.partner.root.visible&&f.lead.root.position.length()<1e-6)
    }finally{f.dispose()}
  }
}))

test('The sheet unrolls at the catch. The printed rook then leaves the picture',()=>studio(()=>{
  const f=setup('court',-1,41,false,false)
  try{
    f.pose(offer)
    const mesh=f.props.root.getObjectByName('Late edition') as Mesh
    const moon=f.props.root.getObjectByName('Moonrise') as Mesh
    const cartoon=f.props.root.getObjectByName('Stop press') as Mesh
    const paper=mesh.geometry
    const extent=(t:number)=>{
      f.pose(t)
      paper.computeBoundingBox()
      return paper.boundingBox!.getSize(new Vector3())
    }
    const rolled=extent(catchAt)
    assert.ok(rolled.x<.22&&rolled.z>.14)
    assert.ok(!moon.visible&&!cartoon.visible)
    const halfway=extent(.718)
    assert.ok(halfway.x>.35&&halfway.x<.88)
    const flat=extent(open)
    assert.ok(flat.x>.93&&flat.z<.124)
    close(rolled.y,flat.y)
    assert.ok(moon.visible&&cartoon.visible)
    const height=cartoon.position.y
    f.pose(.899)
    assert.ok(cartoon.position.y>height+.153)
    f.pose(.928)
    assert.ok(moon.visible&&!cartoon.visible)
    f.pose(.973)
    assert.deepEqual(bounds(f.props.root),[Infinity,-Infinity])
  }finally{f.dispose()}
}))

test('Seeking and reversing draw order reproduce the sheet, print and launch clouds',()=>studio(()=>{
  const f=setup('festival',1,43,true,false)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const meshes:(string|number)[][]=[]
    f.props.root.traverseVisible(o=>{
      if(o instanceof Mesh)meshes.push([o.name,o.geometry.uuid,...o.matrixWorld.toArray(),...o.geometry.attributes.position.array])
    })
    return meshes
  }
  try{
    const roll=frame(offer),ping=frame(bonk),half=frame(.722),full=frame(extra)
    assert.equal(roll.length,1)
    assert.ok(ping.some(row=>row[0]==='Bonk')&&ping.some(row=>String(row[0]).startsWith('Launch cloud')))
    assert.equal(full.length,3)
    assert.deepEqual(frame(.977),[])
    assert.deepEqual(frame(.722,true),half)
    assert.deepEqual(frame(offer,true),roll)
    assert.deepEqual(frame(bonk,true),ping)
    assert.deepEqual(frame(extra,true),full)
    assert.ok(isLaunchWindow(f.spec))
    for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
      const copy={...f.spec}
      Object.assign(f.spec,patch)
      assert.ok(!isLaunchWindow(f.spec))
      assert.ok(!frame(bonk).some(([name])=>['Late edition','Bonk','Moonrise','Stop press'].includes(String(name))))
      Object.assign(f.spec,{special:undefined,reduced:false,interlude:false},copy)
    }
    assert.deepEqual(frame(offer),roll)
  }finally{f.dispose()}
}))

test('The paper clears portraits on either piece, on the nearest square and the long diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?44:43,false,side===1,true,(who==='lead'?6:1)*Math.SQRT2)
    const actor=f[who]
    f.spec.photo=true
    actor.setPhoto('single portrait')
    try{
      for(const t of [...times,.18,.196,.247,.258,.305,.353,.362,.371,.628,.66,.693,.721,.764,.874]){
        f.pose(t,t>catchAt)
        if(!actor.root.visible)continue
        for(const root of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(actor,root,root===actor.root)
          assert.ok(depth<.002,[style,side,who,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The rim follows a continuous arc through the windup, impact, rebound and unrolling',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?41:43,side===-1,side===1,false)
    try{
      f.pose(.196)
      const m=f.props.root.getObjectByName('Late edition')!
      let last=point(m,0,halfHeight)
      for(let i=198;i<=900;i+=2){
        f.pose(i/1000)
        const next=point(m,0,halfHeight)
        assert.ok(last.distanceTo(next)<.084,[style,side,i,last.distanceTo(next)].join(' '))
        last=next
      }
    }finally{f.dispose()}
  }
}))
