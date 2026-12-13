import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import type { MoveSpec } from '../choreography'
import { interludes } from '../ru-captures'
import { interludeProps } from './index'
import { Rehearsal, specFor } from './rehearse'

const cues: Record<string, number> = {
  pp:.503,pn:.387, pb:.377, pr:.309, pq:.452, np:.421, nn:.315, nb:.319, nr:.371, nq:.493,
  bp:.349, bn:.453, bb:.363, br:.48, bq:.517, rp:.478, rn:.364, rb:.326, rr:.451,
  rq:.434, qp:.513, qn:.472, qb:.46, qr:.391, qq:.447, kp:.537, kn:.465, kr:.528, kq:.431,
}

function visible(stage:Rehearsal) {
  const list:Mesh[]=[]
  stage.props.root.traverseVisible(x=>{ if(x instanceof Mesh)list.push(x) })
  return list
}

function render(stage:Rehearsal, spec:MoveSpec, t:number, reverse=false, court=false) {
  stage.pose(spec,t,court?'court':'festival',reverse)
  const values=visible(stage).flatMap(x=>x.matrixWorld.elements)
  assert.ok(values.every(Number.isFinite))
  return values
}

test('Interlude prop table covers every capture with a physical object',()=>{
  assert.deepEqual(Object.keys(cues).sort(),Object.keys(interludeProps).sort())
  assert.deepEqual(Object.keys(interludes).filter(x=>!interludeProps[x]).sort(),['kb'])
  const stage=new Rehearsal()
  try{
    for(const key of ['kb'])assert.deepEqual(render(stage,specFor(key,43),.431),[])
    for(const [key,t] of Object.entries(cues)){
      const spec=specFor(key,42)
      const first=render(stage,spec,t)
      assert.ok(first.length,key)
      for(const special of ['enPassant','promotion'] as const) {
        // Promotion uses the main capture. Only the speech, wheel and
        // royal glove stay on stage until the costume change.
        const actual=render(stage,{...spec,special},t)
        if(special==='promotion'&&(key==='pb'||key==='pn'||key==='pq')){
          assert.ok(actual.length)
          assert.notDeepEqual(actual,first)
          assert.deepEqual(actual,render(stage,{...spec,interlude:false,special},t))
        }else assert.deepEqual(actual,[],key)
      }
      assert.deepEqual(render(stage,{...spec,reduced:true},t),[],key)
      assert.deepEqual(render(stage,spec,0),[],key)
      assert.deepEqual(render(stage,spec,1),[],key)
    }
    let made=0,disposed=0
    stage.props.root.traverse(o=>{
      if(o instanceof Mesh){
        made++
        o.geometry.addEventListener('dispose',()=>disposed++)
      }
    })
    stage.props.dispose()
    assert.ok(made>=29)
    assert.equal(disposed,made)
  }finally{stage.dispose()}
})

test('Capture props seek exactly in either drawing order after a cast and take change',()=>{
  const stage=new Rehearsal()
  try{
    for(const [key,t] of Object.entries(cues))for(const seed of [42,43]){
      const spec=specFor(key,seed)
      const first=render(stage,spec,t)
      render(stage,spec,.782,true)
      const second=render(stage,spec,t,false,true)
      render(stage,{...spec,interlude:false,encore:true},.421,true)
      render(stage,{...spec,interlude:false},.491)
      assert.deepEqual(render(stage,spec,t,true),first,key)
      assert.deepEqual(render(stage,spec,t,true,true),second,key)
    }
  }finally{stage.dispose()}
})

test('The broom, shoe cover, carousel pole and bedding clear the playing surface',()=>{
  const stage=new Rehearsal(),box=new Box3()
  try{
    for(const id of ['pr','rp','qn','kq','qq']) for(const seed of [42,43]){
      const spec=specFor(id,seed)
      for(const i of [false,true]) for(let j=1;j<60;j++){
        render(stage,spec,j/60,false,i)
        for(const mesh of visible(stage)){
          box.setFromObject(mesh,true)
          assert.ok(box.min.y>=-.002,id+' at '+j+'/60, y='+box.min.y)
        }
      }
    }
  }finally{stage.dispose()}
})

test('The vegetable, stack of coats, bellows and flying pancake hit their visual cues',()=>{
  const stage=new Rehearsal()
  const meshes=(id:string,t:number)=>{
    render(stage,specFor(id,43),t)
    return visible(stage)
  }
  try{
    assert.equal(meshes('pq',.327).length,1)
    assert.equal(meshes('pq',.675).length,2)
    assert.equal(meshes('pq',.777).length,1)
    assert.equal(meshes('qp',.311).length,2)
    assert.equal(meshes('qp',.522).length,3)
    const open=meshes('nq',.711)[0].scale.x
    const shut=meshes('nq',.379)[0].scale.x
    assert.ok(open>2*shut)
    const at = (t:number) => meshes('np',t).at(-1)!.getWorldPosition(new Vector3())
    assert.ok(at(.382).y>at(.504).y+1)
    const layers=meshes('kq',.468)
    assert.equal(layers.length,3)
    assert.ok(layers.every((m,i)=>m.position.y>i*.076))
    assert.equal(meshes('kn',.467).length,3)
    assert.equal(meshes('kn',.693).length,0)
  }finally{stage.dispose()}
})

test('The clock stays on the rook as it turns through a half circle',()=>{
  const stage=new Rehearsal()
  try{
    for(const seed of [42,43]){
      const spec=specFor('qr',seed)
      let prev:Vector3|undefined
      for(let i=33;i<=115;i++){
        stage.pose(spec,i/200,'festival',false,0)
        const center=visible(stage)[0].getWorldPosition(new Vector3())
        if(prev)assert.ok(center.distanceTo(prev)<.07,'dial jumps at '+i+'/200')
        prev=center
      }
    }
  }finally{stage.dispose()}
})
