import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Raycaster,Vector3,type Object3D} from 'three'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {inside,outline,overlap} from '../ru-angle/contact'
import {studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {birdie,catchFoot,catchPrint,focus,gone,land,print,profile,proud,snap} from './index'

const example:MoveSpec={role:'p',captured:'q',distance:Math.SQRT2,seed:42,encore:true}
const sides=[-1,1] as const
const marks=[focus,birdie,profile,snap,.546,catchFoot,gone,print,catchPrint,land,proud]

test('The queen tries two sizes, shuts her eyes at the shutter and exits feet first',()=>{
  assert.equal(captureName(example),'Staff photo')
  assert.notEqual(captureName({...example,encore:false}),captureName(example))
  assert.notEqual(captureName({...example,interlude:true}),captureName(example))
  for(const style of styles)for(const cameraSide of sides)for(const crowded of [true,false]){
    const spec={...example,style,cameraSide,crowded,propSide:opposite(cameraSide)}
    const pawn=(t:number)=>sampleMove(spec,t)
    const queen=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(pawn(0),restPose())
    assert.deepEqual(pawn(1),restPose(1))
    assert.ok(queen(focus).stretch>queen(birdie).stretch+.3)
    assert.equal(queen(profile).blink,0)
    assert.equal(queen(snap).blink,1)
    assert.equal(queen(snap).face,'smile')
    assert.ok(queen(catchFoot).pitch<-1.52)
    assert.equal(queen(gone).scale,0)
    assert.equal(pawn(land).advance,1)
    assert.equal(pawn(land).lift,0)
    assert.equal(glove(pawn(proud),cameraSide).gesture,'point')
    assert.equal(pawn(proud).face,'smug')
    assert.notEqual(queen(profile).headRoll,sampleVictim({...spec,seed:45},profile).headRoll)
    assert.deepEqual(queen(profile),sampleVictim({...spec},profile))
    let advance=0,size=1
    for(let i=1;i<=500;i++){
      const t=i/500,a=pawn(t),b=queen(t)
      assert.ok(a.advance>=advance&&b.scale<=size)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>.135)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      advance=a.advance
      size=b.scale
    }
    for(const t of marks){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.000001)
      const reduced=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(reduced,restPose(reduced.advance))
    }
  }
})

const point=(o:Object3D,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(o.matrixWorld)
function visible(root:Object3D){
  const list:Mesh[]=[]
  root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
  return list
}
function part(root:Object3D,name:string){
  const model=visible(root).find(m=>m.name===name)
  assert.ok(model,name)
  return model
}

// Sample the visible pigment between each sitter's eyes. This catches
// a swapped paint job even if both meshes still have their usual names.
function ivory(card:Mesh,x:number,y:number){
  const axis=new Vector3(0,0,-1).transformDirection(card.matrixWorld)
  const ray=new Raycaster(point(card,x,y,.3),axis)
  const [hit]=ray.intersectObject(card,false)
  assert.ok(hit?.face)
  return card.geometry.attributes.color.getX(hit.face.a)>.6
}

test('Both grips seat on the camera, the bird rides its spring and the royal plinth meets the glass',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,side<0)
    const {root}=f.props
    try{
      const lengths:number[]=[]
      for(const t of [focus,birdie,profile,snap,catchFoot,.599,.615]){
        const label=[style,side,photo,t].join(' ')
        f.pose(t,t>snap)
        const box=part(root,'Camera body')
        const center=point(f.lead.handAnchor(-1)).lerp(point(f.lead.handAnchor(1)),.5)
        assert.ok(center.distanceTo(point(box,0,-.049,-.102))<.00001,label)
        const cloth=part(root,'Red bellows'),lens=part(root,'Brass lens')
        assert.ok(point(cloth,0,0,1).distanceTo(point(lens))<.00001,label)
        lengths.push(point(cloth).distanceTo(point(lens)))
        if(t===birdie||t===profile){
          const bird=part(root,'Canary'),spring=part(root,'Canary spring')
          assert.ok(Math.abs(point(bird).distanceTo(point(spring,0,.16))-.068)<.00001,label)
        }
        assert.equal(visible(root).some(m=>m.name==='Shutter flash'),t===snap)
        if(t>=catchFoot){
          // A ring around the tube throws off a plain bounding-box test.
          // Locate the central glass surface and compare with the foot.
          const vertices=lens.geometry.attributes.position
          let front=0
          for(let i=0;i<vertices.count;i++)if(Math.hypot(vertices.getX(i),vertices.getY(i))<.043)
            front=Math.max(front,vertices.getZ(i))
          assert.ok(front>.14)
          const gap=point(lens,0,0,front).distanceTo(point(f.partner.root))
          assert.ok(gap<.008,label+' plinth gap '+gap)
        }
      }
      assert.ok(lengths[0]>lengths[1]+.08&&lengths[2]>lengths[1]+.08)
    }finally{f.dispose()}
  }
}))

test('The print faces each seat and stays in the correct glove, with reversed colours for Black',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const seed of [41,42]){
    const f=setup(style,side,seed,false,seed===41,seed===42)
    const color=f.partner.piece.color==='b'?'black':'white'
    try{
      f.spec.propSide=opposite(side)
      f.pose(snap)
      assert.ok(!visible(f.props.root).some(m=>m.name.startsWith('Print')))
      f.pose(print)
      const card=part(f.props.root,'Print '+color+' queen')
      assert.ok(card.scale.x>0&&card.scale.x<.4)
      const cameraPosition=f.heading
      const view=new Vector3(Math.sin(cameraPosition),0,Math.cos(cameraPosition))
      for(const t of [catchPrint,.761,land,.818,proud,.902]){
        f.pose(t,t>land)
        assert.deepEqual(visible(f.props.root),[card])
        const palm=point(f.lead.handAnchor(opposite(side))).applyMatrix4(card.matrixWorld.clone().invert())
        assert.ok(Math.abs(palm.x)<.25&&Math.abs(palm.y)<.034&&Math.abs(palm.z)<.015)
        const outward=new Vector3(0,0,1).transformDirection(card.matrixWorld)
        assert.ok(outward.dot(view)>.905)
        assert.ok(point(card,0,.68).y>point(f.lead.head).y+.38)
        if(t===proud){
          assert.equal(ivory(card,-.06,.398),f.partner.piece.color==='w')
          assert.equal(ivory(card,.147,.261),f.lead.piece.color==='w')
        }
      }
      f.pose(.971)
      assert.equal(visible(f.props.root).length,0)
    }finally{f.dispose()}
  }
}))

test('A portrait on either actor clears the camera, card, surrounding cast and both sets of arms',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['partner','lead'] as const){
    const f=setup(style,side,side===1?42:43,false,side===1)
    const actor=f[owner]
    try{
      f.spec.photo=true
      actor.setPhoto('fixture')
      for(const t of [.102,.182,.267,.333,...marks,.524,.571,.61,.681,.698,.727,.754,.778,.94]){
        f.pose(t)
        if(!actor.root.visible)continue
        for(const o of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const overlap=inside(actor,o,o===actor.root)
          assert.ok(overlap<.002,[style,owner,side,t,overlap].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The Festival mitten clears the cheek as the picture is put away',()=>studio(()=>{
  for(const side of sides){
    const f=setup('festival',side,43,false,false)
    try{
      for(let i=933;i<=977;i++){
        f.pose(i/1000)
        const {parts}=outline(f.lead.root,f.lead,side)
        assert.ok(overlap(parts.get('p head')!,parts.get('p far')!)<=2,'Returning glove at '+i)
      }
    }finally{f.dispose()}
  }
}))

test('A seek restores the same meshes and transforms after promotion, another take or reduced motion',()=>studio(()=>{
  const f=setup('court',-1,42,false,true)
  const matrices=()=>visible(f.props.root).map(m=>m.matrixWorld.toArray())
  try{
    for(const t of [profile,snap,catchFoot,print,proud]){
      f.pose(t)
      const meshes=visible(f.props.root)
      assert.ok(meshes.length)
      const values=matrices()
      for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
        Object.assign(f.spec,patch)
        f.pose(t)
        assert.ok(visible(f.props.root).every(m=>!meshes.includes(m)))
        Object.assign(f.spec,{encore:true,interlude:false,reduced:false,special:undefined})
        f.pose(.96)
        f.pose(t,true)
        assert.deepEqual(matrices(),values)
        assert.ok(visible(f.props.root).every((m,i)=>m===meshes[i]))
      }
    }
  }finally{f.dispose()}
}))
