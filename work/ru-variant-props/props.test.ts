import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { specials } from '../ru-variants'
import { VariantProps } from './index'
import { Cast, type Show } from './rehearse'

type Id=Show['id']
const cues:Partial<Record<Id,number>>={
  'postcard-pawn':4.43,'postcard-knight':4.39,'postcard-bishop':5.81,'postcard-again':4.52,
  'house-king':4.455,'house-rook':3.235,'house-swap':5.63,'house-across':5.31,
  'house-long':2.79,'house-standard':5.23,
}

class Stage{
  props=new VariantProps()
  actors=new Cast()
  at(id:Id,time:number,seed=43,shift?:Vector3){
    const scene=specials.find(s=>s.id===id)!
    const style=seed===43?'festival':'court'
    const {cast,poses,line,t}=this.actors.take(scene,time,style,seed)
    this.props.root.position.set(0,0,0)
    if(shift){
      this.props.root.position.copy(shift)
      for(const f of cast)f.root.position.add(shift)
    }
    this.props.update(id,line,t,cast,poses,style)
    return this.visible()
  }
  visible(){
    this.props.root.updateMatrixWorld(true)
    const out:Mesh[]=[]
    this.props.root.traverseVisible(o=>{if(o instanceof Mesh)out.push(o)})
    return out
  }
  named(name:string){
    const o=this.props.root.getObjectByName(name)
    assert.ok(o,name)
    return o
  }
  dispose(){this.props.dispose();this.actors.dispose()}
}

const snapshot=(all:Mesh[])=>all.map(o=>[
  o.id,...o.matrixWorld.elements,
  ...(o.name==='Trailing velvet'?o.geometry.attributes.position.array:[]),
])

test('The ten prop duets cache their own objects and leave the two mimes clear',()=>{
  const s=new Stage()
  try{
    for(const {id} of specials){
      const t=cues[id]
      assert.equal(s.at(id,t??.4).length>0,t!==undefined,id)
      s.props.clear()
      assert.equal(s.visible().length,0,id)
    }
    assert.equal(s.props.root.children.length,10)
    const {cast,poses}=s.actors.take(specials[0],.31,'festival',43)
    for(const [id,n] of [['missing',0],['postcard-pawn',5],['house-king',-.1],['house-standard',1.5]] as const){
      s.at('house-king',.1)
      s.props.update(id,n,.25,cast,poses,'festival')
      assert.equal(s.visible().length,0,id)
    }
    let count=0,disposed=0
    s.props.root.traverse(o=>{
      if(o instanceof Mesh){
        count++
        o.geometry.addEventListener('dispose',()=>disposed++)
      }
    })
    s.props.dispose()
    s.props.dispose()
    assert.ok(count>10)
    assert.equal(disposed,count)
    assert.equal(s.props.root.children.length,0)
  }finally{s.dispose()}
})

test('Rewinds, line boundaries and cast changes reproduce the same performance, including the moving cape',()=>{
  const s=new Stage()
  const shift=new Vector3(-.5,.172,.5)
  try{
    for(const scene of specials)for(const seed of [42,43]){
      const {id}=scene,t=cues[id]??.76,style=seed===43?'festival':'court'
      for(let n=1;n<scene.lines.length;n++){
        const {cast,poses}=s.actors.take(scene,n,style,seed)
        s.props.update(id,n-1,1,cast,poses,style)
        const end=snapshot(s.visible())
        s.props.update(id,n,0,cast,poses,style)
        assert.deepEqual(snapshot(s.visible()),end,id)
      }
      const shown=s.at(id,t,seed)
      const frame=snapshot(shown)
      const points=shown.map(o=>o.getWorldPosition(new Vector3()).add(shift))
      const moved=s.at(id,t,seed,shift)
      moved.forEach((o,i)=>assert.ok(o.getWorldPosition(new Vector3()).distanceTo(points[i])<1e-9,id))
      s.at(id,scene.lines.length,85-seed)
      s.at('house-across',2.337,85-seed)
      s.at('postcard-knight',4.206,85-seed)
      s.at(id,.097,85-seed)
      assert.deepEqual(snapshot(s.at(id,t,seed)),frame,id)
    }
  }finally{s.dispose()}
})

test('A collar opens into trousers, the diagonal crosses the columns and the cat waits for the meow',()=>{
  const s=new Stage()
  try{
    const names=(id:Id,t:number)=>s.at(id,t).map(o=>o.name).sort()
    assert.deepEqual(names('postcard-again',4.13),['Striped collar'])
    assert.deepEqual(names('postcard-again',4.449),['Belt buckle','Patched leg','Right leg'])
    assert.ok(!names('postcard-bishop',3.73).includes('Diagonal'))
    const line=(t:number)=>{
      s.at('postcard-bishop',t)
      return s.named('Diagonal').scale.x
    }
    assert.ok(line(5.319)<line(5.489)&&line(5.489)<line(5.69))
    assert.equal(line(5.81),1)
    for(const [id,name,t] of [
      ['postcard-pawn','Pompom',4.19],['postcard-knight','Wooden grip',4.39],
      ['house-swap','Sleeping bear',2.42],['house-standard','Right whiskers',5.15],
    ] as const){
      assert.ok(!names(id,t-.45).includes(name))
      assert.ok(names(id,t).includes(name))
    }
  }finally{s.dispose()}
})

test('Three sunsets, two snips and one glass empty on their action cues',()=>{
  const s=new Stage()
  try{
    const y=(t:number)=>{
      s.at('house-rook',t)
      return s.named('Sunflower').getWorldPosition(new Vector3()).y
    }
    for(const [noon,evening] of [[3.235,3.365],[3.515,3.665],[3.815,3.983]])
      assert.ok(y(noon)>y(evening)+.08)
    for(const t of [5.31,5.53]){
      s.at('house-across',t-.1)
      assert.ok(s.named('Top blade').rotation.z>.28)
      s.at('house-across',t)
      assert.ok(s.named('Top blade').rotation.z<.02)
    }
    assert.ok(s.at('house-king',4.12).some(o=>o.name==='Water line'))
    assert.ok(s.at('house-king',4.44).some(o=>o.name==='Spill'))
    assert.ok(!s.at('house-king',4.58).some(o=>o.name==='Water line'))
  }finally{s.dispose()}
})
