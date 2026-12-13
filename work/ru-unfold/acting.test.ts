import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Vector3 } from 'three'
import { restPose, sampleMove, type Side } from '../choreography'
import { gestureCue, mirror } from '../choreography/motion'
import { sampleConversation } from '../double-acts'
import { finalePose } from '../ru-finale-acting'
import { wardrobe } from '../wardrobe'

const eras = ['modern', 'medieval'] as const
const sides = [-1, 1] as const
function dress(role:'r'|'b'|'k', era:typeof eras[number], lead:Side) {
  return wardrobe({
    piece:{id:'A:a1',color:'w',role}, era, seed:lead===1?42:43, feminine:false
  }, '#c39a83')
}

test('The lower cuff clears the resting hand in either direction of Brick’s double take',()=>{
  for(const era of eras)for(const side of sides){
    const d=dress('r',era,side)
    const top=d.handAnchor(side),lower=d.handAnchor(side===1?-1:1)
    const stance=()=> {
      assert.ok(top.position.distanceTo(new Vector3(-.076*side,.39,.214))<1e-8)
      assert.ok(lower.position.distanceTo(new Vector3(.051*side,.282,.207))<1e-8)
    }
    stance()
    let raised=false
    for(let frame=0;frame<=360;frame++){
      const p=sampleConversation('r','n',42,frame/360,false,side,'Brick')
      d.gesture(p)
      assert.ok(top.position.distanceTo(lower.position)>.105)
      const h=side===1?p.left:p.right
      if(h.gesture==='point' && h.y>.29){
        // Once unfolded, the gesture still lands on the original mark.
        assert.ok(lower.position.distanceTo(new Vector3(-.31*side+h.x,.37+h.y,.1+h.z))<1e-8)
        raised=true
      }
    }
    assert.ok(raised)
    d.gesture(restPose())
    stance()
  }
})

test('The polishing hand stays on its own side, buffs twice and catches the falling halo',()=>{
  for(const era of eras)for(const seed of [42,43,44,52]){
    const side=mirror(seed)
    const d=dress('b',era,side)
    const palm=d.handAnchor(side).position
    const [upper,lower]=d.body.children.slice(side===1?4:1)
    const cloth=[new Box3(),new Box3()],hoop=[new Box3(),new Box3()]
    for(let frame=0;frame<=240;frame++){
      const mark=frame/240
      const p=sampleMove({role:'b',distance:Math.sqrt(18),variant:3,seed},gestureCue(seed,mark))
      d.gesture(p)
      assert.ok(upper.scale.y<1.5 && lower.scale.y<1.5)
      if(palm.y>.9||mark>=.15&&mark<=.87)
        assert.ok(palm.x*side>.21 && lower.position.x*side>.21)
      const grip=(side===1?p.right:p.left).gesture
      if(mark>=.15&&mark<=.41){
        assert.equal(grip,'fist')
        assert.equal(p.face,'smile')
        cloth[mark<.287?0:1].expandByPoint(palm)
      }
      if(mark>=.55&&mark<=.85){
        assert.equal(grip,'point')
        if(mark<=.59)assert.equal(p.face,'shock')
        if(mark>=.70&&mark<=.82)assert.equal(p.face,'smug')
        hoop[mark<.72?0:1].expandByPoint(palm)
      }
    }
    // The gesture varies in height with the seed. Check the travel of
    // each stroke independently, then the wider circles of the fingertip.
    for(const stroke of cloth){
      const span=stroke.getSize(new Vector3())
      assert.ok(stroke.min.y>.85&&span.y>.055&&span.z>.07)
    }
    for(const turn of hoop){
      const span=turn.getSize(new Vector3())
      assert.ok(turn.max.y<.79&&span.y>.08&&span.x>.16)
    }
  }
})

test('The rook measures and the king blindfolds within reach of both sleeves',()=>{
  for(const era of eras)for(const side of sides)for(const id of ['castle','mate-n']){
    const measuring=id==='castle'
    const d=dress(measuring?'r':'k',era,side)
    for(const seed of [42,43,47])for(let step=0;step<250;step++){
      const t=step/50
      const p=finalePose(id,measuring?0:1,Math.floor(t),t%1,seed)
      d.gesture(p)
      for(const i of [1,2,4,5])assert.ok(d.body.children[i].scale.y<1.65,id+' at '+t)
      if(measuring && t>2.18 && t<2.82)
        assert.ok(d.handAnchor(-1).position.distanceTo(d.handAnchor(1).position)>.16)
    }
  }
})
