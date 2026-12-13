import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3, type Object3D } from 'three'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { hemDistance, setup } from './fixture'
import { bow, gone, green, land, pinch, pull, settle, steal, sweep, warm } from './marks'

test('Both divas take a full-sized curtain call before the winner takes the square',()=>{
  for(const cameraSide of [-1,1] as const)for(const crowded of [true,false]){
    for(const distance of [1,Math.SQRT2,3,7,7*Math.SQRT2]){
      const spec:MoveSpec={role:'q',captured:'q',distance,seed:41,cameraSide,crowded,propSide:opposite(cameraSide)}
      assert.equal(captureName(spec),'Duelling divas')
      const star=(t:number)=>sampleMove(spec,t)
      const guest=(t:number)=>sampleVictim(spec,t)
      assert.equal(guest(.256).face,'smug')
      assert.equal(glove(star(pinch),cameraSide).gesture,'fist')
      assert.equal(guest(steal).face,'shock')
      assert.equal(star(steal).face,'smug')
      assert.equal(star(steal).blink,1)
      assert.equal(glove(star(green),opposite(cameraSide)).gesture,'point')
      assert.equal(guest(green).face,'oops')
      assert.equal(guest(bow).face,'smile')
      assert.equal(guest(bow).blink,1)
      assert.ok(guest(bow).pitch>.3)
      assert.ok(guest(bow).headPitch>.45)
      assert.equal(guest(sweep).scale,1)
      assert.ok((guest(.735).forward??0)<-.1)
      assert.equal(guest(gone).scale,0)
      assert.equal(star(pinch).advance,star(sweep).advance)
      assert.equal(star(land).advance,1)
      assert.equal(star(land).face,'smile')
      assert.equal(star(1).advance,1)
    }
  }
})

function point(m:Object3D,y=0) {
  return new Vector3(0,y,0).applyMatrix4(m.matrixWorld)
}

// The light should envelop the head, even if the viewer is at an angle.
function lit(shaft:Object3D,head:Object3D) {
  const source=point(shaft,1),bottom=point(shaft),centre=point(head)
  const f=(centre.y-bottom.y)/(source.y-bottom.y)
  assert.ok(f>0&&f<1)
  const radius=new Vector3().setFromMatrixColumn(shaft.matrixWorld,0).length()
  assert.ok(bottom.lerp(source,f).distanceTo(centre)<radius*(1-.85*f))
}

test('One warm spot follows the stolen hem, then the green arrow follows its owner',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const {pose,spec,lead,partner,props,dispose}=setup(style,side,side===1?41:42,photo,photo,photo)
    try{
      spec.propSide=opposite(side)
      const drawn=()=>{
        const meshes:Mesh[]=[]
        props.root.traverseVisible(m=>{if(m instanceof Mesh)meshes.push(m)})
        return meshes
      }
      pose(warm)
      assert.equal(drawn().length,2)
      const amber=props.root.getObjectByName('Stolen light')!
      const mint=props.root.getObjectByName('Green light')!
      const sign=props.root.getObjectByName('Way out')!
      const lamp=props.root.getObjectByName('Follow spot')!
      const picture=()=>drawn().map(m=>m.matrixWorld.toArray())
      pose(.226)
      assert.ok(!sign.visible)
      lit(amber,partner.head)
      for(const t of [pinch,pull,.361,.388,.405,.422,.441,steal,.483,settle]){
        pose(t,true)
        const gap=hemDistance(lead.handAnchor(side),amber)
        assert.ok(gap<.016,[style,side,photo,t,gap].join(' '))
        if(t<=pull)lit(amber,partner.head)
        if(t>=steal)lit(amber,lead.head)
        assert.ok(point(amber,1).distanceTo(point(lamp))<1e-7)
        assert.ok(point(amber).y>.3)
        assert.ok(picture().flat().every(Number.isFinite))
        if(t===.422)assert.ok(point(amber,1).z-point(amber).z>.26)
      }
      pose(green)
      assert.equal(drawn().length,4)
      assert.ok(drawn().every(m=>!m.castShadow))
      assert.ok(new Vector3(1,0,0).transformDirection(sign.matrixWorld).z>.65)
      lit(amber,lead.head)
      lit(mint,partner.head)
      const held=picture()
      pose(bow)
      lit(mint,partner.head)
      assert.ok(point(sign).y>point(partner.head).y+.36)
      pose(.724)
      assert.ok(sign.visible&&!lamp.visible)
      for(const t of [.099,gone,land,.975,1]){
        pose(t)
        assert.equal(drawn().length,0)
      }
      pose(green,true)
      assert.deepEqual(picture(),held)
      spec.reduced=true
      pose(green)
      assert.equal(drawn().length,0)
      assert.equal(sampleMove(spec,green).face,'neutral')
    }finally{dispose()}
  }
}))
