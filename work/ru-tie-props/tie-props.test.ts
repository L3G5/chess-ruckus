import assert from 'node:assert/strict'
import test from 'node:test'
import { Matrix4, type Mesh, Vector3 } from 'three'
import { styles,stubDOM } from '../ru-ensemble-props/rehearse'
import { tieBits } from '../ru-ties'
import { ids,rig,type Id } from './rehearse'

const mesh=(meshes:Mesh[],name:string)=>{
  const found=meshes.find(m=>m.name===name)
  assert.ok(found,'expected visible '+name)
  return found
}

test('Each draw has a stable set of real meshes, including when seeking or turning the board',()=>{
  const restore=stubDOM()
  try{
    assert.deepEqual(ids,Object.keys(tieBits))
    for(const style of styles)for(const white of [true,false]){
      const show=rig(style,white)
      try{
        const snapshot=(id:Id,t:number,yaw:number)=>{
          const view=new Matrix4().makeRotationY(-yaw)
          const pieces=show.pose(id,t,yaw)
          assert.ok(pieces.length>0&&pieces.length<=6)
          return pieces.flatMap(o=>[
            o.id,o.geometry.id,o.geometry.drawRange.count,
            ...view.clone().multiply(o.matrixWorld).elements,
          ])
        }
        for(const id of ids){
          for(const t of [0,1])assert.equal(show.pose(id,t).length,0)
          for(const t of [.18,.32,.42,.51,.637,.701,.765,.84]){
            const first=snapshot(id,t,0)
            snapshot(id,.85,2.1)
            snapshot(id,.09,1.55)
            assert.deepEqual(snapshot(id,t,0),first)
            const turned=snapshot(id,t,2.75)
            assert.ok(turned.every((v,i)=>v===first[i]||Math.abs(v-first[i])<1e-9))
          }
        }
      }finally{show.dispose()}
    }
  }finally{restore()}
})

test('The roller reverses, leaves the first coat in place, then paints the second over it',()=>{
  const show=rig('festival',true)
  try{
    const swipe=(t:number)=>{
      const parts=show.pose('stalemate',t)
      const coat=(name:string)=>parts.find(m=>m.name===name)?.geometry.drawRange.count??0
      return {x:mesh(parts,'Paint roller').position.x,blue:coat('Wet paint'),aqua:coat('Wet overcoat')}
    }
    const start=swipe(.09),end=swipe(.18),back=swipe(.44),middle=swipe(.61),again=swipe(.72)
    assert.ok(start.x<0&&end.x>.3&&back.x<0)
    assert.ok(start.blue<end.blue&&end.blue===back.blue)
    assert.ok(back.aqua===0&&middle.aqua>0&&middle.aqua<again.aqua)
    assert.equal(again.x,end.x)
    assert.equal(again.aqua,again.blue)
  }finally{show.dispose()}
})

test('The stylus jumps at the same groove on all three clicks, after the early lean',()=>{
  const show=rig('court',true)
  try{
    const strike=(t:number)=>{
      const parts=show.pose('threefold',t)
      const needle=mesh(parts,'Pickup').rotation
      return {mark:mesh(parts,'Skipping record').rotation.y,lift:needle.x,swing:needle.y}
    }
    const one=strike(.18),two=strike(.44),early=strike(.62),last=strike(.70)
    for(const [i,row] of [two,last].entries()){
      assert.ok(Math.abs(row.mark-one.mark-2*Math.PI*(i+1))<1e-9)
      assert.ok(Math.abs(row.lift-one.lift)<1e-9)
      assert.ok(Math.abs(row.swing-one.swing)<1e-9)
    }
    assert.ok(early.lift>one.lift+.25)
  }finally{show.dispose()}
})

test('One flame bends with the exhale, leaves a smoking wick, then springs back',()=>{
  const show=rig('festival',false)
  try{
    const flame=(t:number)=>mesh(show.pose('fifty-move',t),'Trick flame')
    assert.ok(Math.abs(flame(.17).rotation.z)<.07)
    assert.ok(flame(.42).rotation.z< -1)
    for(const t of [.51,.58,.65]) {
      const parts=show.pose('fifty-move',t)
      assert.ok(parts.every(o=>o.name!=='Trick flame'))
      mesh(parts,'Wisp')
    }
    const relit=show.pose('fifty-move',.74)
    mesh(relit,'Trick flame')
    mesh(relit,'Relight')
    assert.equal(relit.some(o=>o.name==='Wisp'),false)
    assert.ok(flame(.85).scale.y>.9)
  }finally{show.dispose()}
})

test('The clasps open before the shake. The moth rises on two wingbeats',()=>{
  const show=rig('court',false)
  try{
    const pieces=(t:number)=>show.pose('insufficient',t)
    assert.equal(mesh(pieces(.08),'Front clasp').rotation.x,0)
    assert.ok(mesh(pieces(.2),'Front clasp').rotation.x>.75)
    const shake=pieces(.42)
    assert.ok(mesh(shake,'Royal purse').rotation.z< -2.8)
    assert.ok(!shake.some(o=>o.name==='Treasury moth'))
    const exit=mesh(pieces(.65),'Treasury moth').getWorldPosition(new Vector3())
    const top=mesh(pieces(.89),'Treasury moth').getWorldPosition(new Vector3())
    assert.ok(top.y>exit.y+.62)
    let previous=0,strokes=0
    for(let i=63;i<=92;i++){
      const swing=mesh(pieces(i/100),'Left wing').rotation.y
      if(swing>0&&previous<=0)strokes++
      previous=swing
    }
    assert.equal(strokes,2)
  }finally{show.dispose()}
})
