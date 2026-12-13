import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Mesh,Vector3} from 'three'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {glove} from '../choreography/motion'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {inside} from '../ru-angle/contact'
import {setup} from './fixture'
import {flat,gone,halt,land,listen,lit,pop,release,snuff,twang,waveBack} from './index'

const take:MoveSpec={role:'n',captured:'p',distance:Math.sqrt(5),seed:42,encore:true}

test('Ground crew waves the wrong actor into the air, then the pilot calls the empty tile',()=>{
  assert.equal(captureName(take),'Ground crew')
  assert.notEqual(captureName({...take,encore:false}),captureName(take))
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const seed of [41,42,2709])for(const cameraSide of [-1,1] as const)for(const style of styles){
    const spec={...take,seed,cameraSide,style}
    const pilot=(t:number)=>sampleMove(spec,t)
    const crew=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(pilot(0),restPose())
    assert.deepEqual(pilot(1),restPose(1))
    assert.equal(pilot(waveBack).face,'smile')
    assert.equal(glove(pilot(waveBack),cameraSide).gesture,'open')
    assert.ok(glove(pilot(waveBack),cameraSide).y>glove(pilot(.344),cameraSide).y+.1)
    assert.ok(crew(halt).right.roll>.7&&crew(lit).right.roll<-.35)
    assert.equal(crew(halt).face,'scared')
    assert.equal(crew(flat).blink,1)
    assert.ok(crew(flat).stretch<.75&&crew(pop).lift===0)
    assert.ok(crew(release).lift>1.1&&crew(twang).lift>1.9&&crew(.665).lift>2.15)
    assert.equal(crew(twang).face,'shock')
    assert.ok(pilot(.69).headPitch<0&&pilot(listen).headPitch>.5)
    assert.equal(pilot(land).advance,1)
    assert.equal(pilot(land).lift,0)
    assert.equal(crew(gone).scale,0)
    assert.equal(pilot(listen).face,'oops')
    let advance=0,size=1
    for(let i=0;i<=400;i++){
      const t=i/400,a=pilot(t),b=crew(t)
      assert.ok(a.advance>=advance&&b.scale<=size)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>1.2)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      advance=a.advance
      size=b.scale
    }
    for(const t of [halt,snuff,pop,release,twang,land,listen]){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
  }
  assert.notEqual(sampleVictim(take,twang).lift,sampleVictim({...take,seed:43},twang).lift)
})

// The thumb and fingers straddle the dark grip. Measure it in the moving
// grip's coordinates, independent of actor height, stretch or camera side.
function held(hand:Mesh,grip:Mesh){
  const transform=new Matrix4().copy(grip.matrixWorld).invert().multiply(hand.matrixWorld)
  const p=new Vector3(),mesh=hand.geometry.attributes.position
  let inner=Infinity,outer=0
  for(let i=0;i<mesh.count;i++){
    p.fromBufferAttribute(mesh,i).applyMatrix4(transform)
    if(p.y<-.027||p.y>.111)continue
    const r=Math.hypot(p.x,p.z)
    inner=Math.min(inner,r)
    outer=Math.max(outer,r)
  }
  return inner<.043&&outer>.06
}

// Sample each lamp's actual world-space axis. At the clack, the two
// lamps cross over their bright middle sections, one in front of the other.
function lampGap(a:Mesh,b:Mesh){
  const axis=(m:Mesh,y:number)=>new Vector3(0,y,0).applyMatrix4(m.matrixWorld)
  const o=axis(a,0),p=axis(b,0)
  const u=axis(a,1).sub(o),v=axis(b,1).sub(p)
  const n=u.clone().cross(v)
  const delta=p.clone().sub(o)
  const yA=delta.clone().cross(v).dot(n)/n.lengthSq()
  const yB=delta.clone().cross(u).dot(n)/n.lengthSq()
  assert.ok(yA>.19&&yA<.58&&yB>.19&&yB<.58)
  n.normalize()
  function radius(m:Mesh,y:number){
    const x=new Vector3(1,0,0).applyMatrix4(m.matrixWorld).sub(axis(m,0))
    const z=new Vector3(0,0,1).applyMatrix4(m.matrixWorld).sub(axis(m,0))
    return (.057-.005*(y-.12)/.542)*Math.hypot(n.dot(x),n.dot(z))
  }
  return Math.abs(n.dot(delta))-radius(a,yA)-radius(b,yB)
}

test('Both grips, the luminous X, the spring caps and the knocking fist have physical marks',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=style+' '+side+' '+photo
    try{
      for(const t of [lit,.236,halt,.441,snuff,flat]){
        f.pose(t,t>.4)
        const a=part('Port beacon light'),b=part('Starboard beacon light')
        assert.equal(a.visible,t!==flat)
        assert.equal(b.visible,t!==flat)
        assert.ok(held(f.partner.handAnchor(-1),part('Port beacon')),label+' left grip '+t)
        assert.ok(held(f.partner.handAnchor(1),part('Starboard beacon')),label+' right grip '+t)
        if(t===halt){
          const gap=lampGap(a,b)
          assert.ok(gap>-.003&&gap<.012,label+' gap '+gap)
        }
        if(t===.441)assert.ok(lampGap(a,b)>.033)
      }
      for(const t of [.571,.587,release,.628,.659]){
        f.pose(t)
        const spring=part('Landing spring')
        const [bottom,top]=bounds(spring)
        const height=f.partner.root.position.y
        assert.ok(spring.visible&&Math.abs(bottom)<.0001)
        if(t<=release)assert.ok(Math.abs(top-height)<.0001)
        else assert.ok(height>top+.45)
        const base=spring.getWorldPosition(new Vector3())
        assert.ok(base.length()<.0001)
      }
      f.pose(land)
      assert.ok(bounds(f.lead.root)[0]>=-.001)
      f.pose(listen)
      const tap=bounds(f.lead.handAnchor(side))[0]
      assert.ok(tap>=-.001&&tap<.012,label+' fist '+tap)
    }finally{f.dispose()}
  }
}))

test('The radio follows the near cheek and the same scarf rewinds vertex for vertex',()=>studio(()=>{
  for(const side of [-1,1] as const){
    const f=setup('festival',side,43,false,false,false)
    const visible=()=>{
      const list:Mesh[]=[]
      f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
      return list
    }
    const matrices=()=>visible().map(m=>m.matrixWorld.toArray())
    try{
      f.pose(waveBack)
      const original=matrices()
      const scarf=visible().find(m=>m.name==='Pilot scarf')!
      const boom=visible().find(m=>m.name==='Radio boom')!
      assert.ok(boom.position.x*side>0)
      const read=()=>scarf.geometry.attributes.position.array.slice()
      const folds=read()
      f.pose(.711,true)
      assert.notDeepEqual(read(),folds)
      assert.ok(!visible().some(m=>m.name==='Landing spring'||m.name.endsWith('beacon')))
      f.pose(release)
      assert.ok(visible().some(m=>m.name==='Landing spring'))
      f.pose(.975)
      assert.deepEqual(visible(),[])
      f.pose(waveBack,true)
      assert.deepEqual(matrices(),original)
      assert.ok(visible().includes(scarf))
      assert.deepEqual(read(),folds)
      f.spec.reduced=true
      f.pose(halt)
      assert.deepEqual(visible(),[])
      f.spec.reduced=false
      f.spec.encore=false
      f.pose(waveBack)
      assert.ok(!visible().includes(scarf))
      f.spec.encore=true
      f.pose(waveBack)
      assert.deepEqual(matrices(),original)
      assert.deepEqual(read(),folds)
      f.lead.setPhoto('portrait')
      f.spec.photo=true
      f.pose(halt)
      assert.ok(!visible().includes(boom))
      assert.ok(visible().includes(scarf))
    }finally{f.dispose()}
  }
}))

test('A single portrait keeps its clearance on both sides of the crossing',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const owner of ['lead','partner'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1)
    const portrait=f[owner]
    f.spec.photo=true
    portrait.setPhoto('one portrait')
    try{
      for(const t of [.21,waveBack,.361,halt,.49,flat,release,.635,.652,.688,land,.811,listen]){
        f.pose(t,t>release)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const d=inside(portrait,target,target===portrait.root)
          assert.ok(d<.002,[style,side,owner,t,d].join(' '))
        }
        if(t===halt){
          let radio=false
          f.props.root.traverseVisible(m=>{if(m.name==='Radio boom')radio=true})
          assert.equal(radio,owner==='partner')
        }
      }
    }finally{f.dispose()}
  }
}))
