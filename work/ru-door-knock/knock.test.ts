import assert from 'node:assert/strict'
import test from 'node:test'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { bounds, gap, models, studio, styles } from './model'

const spec:MoveSpec={role:'p',captured:'r',seed:43,distance:Math.SQRT2,style:'court',crowded:false}

test('The pawn plants before the tap, draws the same hand back and waits for the rook to listen',()=>{
  assert.equal(captureName(spec),'Is anybody in?')
  for(const cameraSide of [-1,1] as const){
    const take={...spec,cameraSide}
    const handAt=(t:number)=>glove(sampleMove(take,t),cameraSide)
    const plant=sampleMove(take,.221)
    for(const t of [.293,.321,.444,.5,.58]){
      assert.equal(sampleMove(take,t).advance,plant.advance)
    }
    assert.ok(handAt(.293).z-handAt(.444).z>.48)
    assert.ok(handAt(.5).z-handAt(.444).z>.41)
    const listener=sampleVictim(take,.444)
    assert.ok(listener.pitch>.18)
    assert.ok(glove(listener,opposite(cameraSide)).y>.26)
    assert.equal(glove(listener,opposite(cameraSide)).gesture,'open')
    assert.equal(sampleVictim(take,.577).face,'shock')
    assert.equal(sampleMove(take,.653).face,'shock')
    assert.equal(sampleMove(take,.739).face,'oops')
  }
})

test('Both knocks reach the rendered rook, with room between the two faces',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const busy of [false,true]){
    const {pawn,rook,draw,dispose}=models(style,busy?42:43,side,busy,busy?.81:.348,busy)
    const fist=pawn.handAnchor(side)
    for(const t of [.293,.305,.5]){
      draw(t)
      const error=gap(fist,rook.root).dist
      const tag=[style,side,busy,t,error].join(' ')
      assert.ok(Math.abs(error)<.016,tag)
      assert.ok(gap(pawn.root,rook.root,fist).dist>.01,tag)
    }
    draw(.444)
    assert.ok(gap(fist,rook.root).dist>.4)
    dispose()
  }
}))

test('The open board allows a full fall with the foot on the board. A crowd shortens it',()=>studio(()=>{
  for(const style of styles){
    const {draw,rook,spec,dispose}=models(style)
    for(const t of [.535,.569,.6,.635,.667,.694]){
      const [,p]=draw(t)
      const h=bounds(rook.root)[0]
      assert.ok(h>-.003&&h<.017,[style,t,h].join(' '))
      if(t<.66)assert.equal(p.scale,1)
      if(t===.667){
        assert.ok(p.pitch<-1.5&&p.scale>.99)
        assert.ok((p.forward??0)<-.28)
      }
    }
    assert.equal(sampleVictim(spec,.765).scale,0)
    const inner=sampleVictim({...spec,crowded:true},.597)
    assert.ok(inner.pitch<-.28&&inner.pitch>-.58)
    assert.equal(inner.scale,1)
    dispose()
  }
}))

test('The pawn can change costume after either camera angle without crossing the rook',()=>{
  for(const cameraSide of [-1,1] as const)for(const crowded of [false,true]){
    const take={...spec,cameraSide,crowded,special:'promotion' as const,promotion:'q' as const}
    assert.equal(sampleVictim(take,.71).scale,0)
    assert.ok(sampleMove(take,.659).advance<.45)
    assert.equal(sampleMove(take,.78).scale,0)
  }
})

test('Both taps clear the photo rims with one or both pieces wearing a portrait',()=>studio(()=>{
  for(const style of styles)for(const who of ['pawn','rook','both']){
    const {pawn,rook,draw,dispose,spec}=models(style,43,-1,false,.348)
    spec.photo=true
    if(who!=='rook')pawn.setPhoto('local-fixture')
    if(who!=='pawn')rook.setPhoto('local-fixture')
    const fist=pawn.handAnchor(-1)
    for(const t of [.293,.5]){
      draw(t)
      const error=gap(fist,rook.root).dist
      const tag=[style,who,t,error].join(' ')
      assert.ok(Math.abs(error)<.016,tag)
      assert.ok(gap(pawn.root,rook.root,fist).dist>.01,tag)
    }
    dispose()
  }
}))
