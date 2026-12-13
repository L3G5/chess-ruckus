import assert from 'node:assert/strict'
import test from 'node:test'
import {Float32BufferAttribute, Mesh, PlaneGeometry, Raycaster, Vector3} from 'three'
import {Clay, tau} from '../../src/art/sculpt'
import {finial} from '../../src/art/turning'

function carving(role:'b'|'q',color:'w'|'b'='w'){
  const m=new Clay()
  finial(m,role,color)
  return m.geometry()
}

test('a carved recess changes only its own vertex colors',()=>{
  const sample=new PlaneGeometry(1,1)
  const clay=new Clay()
  const stamp=()=>clay.stamp(sample,'#fff',undefined,undefined,undefined,.2)
  stamp()
  sample.setAttribute('occlusion',new Float32BufferAttribute([1,.5,.25,.1],1))
  stamp()
  sample.deleteAttribute('occlusion')
  stamp()
  const result=clay.geometry()
  assert.deepEqual(Object.keys(result.attributes).sort(),['color','normal','position'])
  const colors=result.attributes.color.array
  assert.deepEqual(colors.slice(0,12),colors.slice(24))
  for(let i=0;i<colors.length;i++){
    const amount=[1,.5,.25,.1][Math.floor((i-12)/3)]??1
    assert.ok(Math.abs(colors[i]-.9*amount)<1e-6)
  }
})

// Compare with the original finial budgets, without counting the separate brass.
for(const role of ['q','b'] as const) test(role+' has matching, finite carvings on both sides',()=>{
  const white=carving(role),black=carving(role,'b')
  const {position,normal,color}=white.attributes
  assert.deepEqual(black.attributes.position.array,position.array)
  assert.deepEqual(black.attributes.normal.array,normal.array)
  assert.deepEqual(black.index!.array,white.index!.array)
  const ids=white.index!.array
  assert.ok(ids.length/3<=(role==='b'?1796:1472))
  assert.ok(position.count<=(role==='b'?1062:887))
  assert.equal(position.count,color.count)
  for(const g of [white,black])assert.ok(g.attributes.color.array.every(x=>x>=0&&x<=1))
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),out=new Vector3()
  for(let i=0;i<position.count;i++){
    assert.ok(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<1e-5)
  }
  for(let i=0;i<ids.length;i+=3){
    a.fromBufferAttribute(position,ids[i])
    b.fromBufferAttribute(position,ids[i+1])
    c.fromBufferAttribute(position,ids[i+2])
    const face=b.sub(a).cross(c.sub(a))
    assert.ok(face.lengthSq()>1e-18,'zero area or invalid index at '+i)
    out.set(0,0,0)
    for(let j=0;j<3;j++)out.add(a.fromBufferAttribute(normal,ids[i+j]))
    assert.ok(face.dot(out)>0,'folded triangle at '+i)
  }
})

test('the slot is open through the bishop and every wall edge meets another face',()=>{
  const geo=carving('b'),model=new Mesh(geo)
  const {position,color}=geo.attributes,ids=geo.index!.array
  const key=(i:number)=>[position.getX(i),position.getY(i),position.getZ(i)].join(',')
  const edges=new Map<string,number>(),walls:string[]=[]
  for(let i=0;i<ids.length;i+=3){
    for(let j=0;j<3;j++){
      const a=ids[i+j],b=ids[i+(j+1)%3],edge=key(a)+'/'+key(b)
      edges.set(edge,(edges.get(edge)??0)+1)
      if(color.getX(a)<.5)walls.push(key(b)+'/'+key(a))
    }
  }
  assert.ok(walls.length>0)
  for(const edge of walls)assert.equal(edges.get(edge),1,'missing or doubled edge '+edge)

  for(const y of [.015,.065,.11]){
    const x=.94*y-.03
    const across=(dx:number)=>new Raycaster(new Vector3(x+dx,y,1),new Vector3(0,0,-1))
    assert.equal(across(0).intersectObject(model).length,0)
    for(const side of [-1,1]){
      assert.ok(across(.05*side).intersectObject(model).length)
      const ray=new Raycaster(new Vector3(x,y,0),new Vector3(side,0,0))
      const hit=ray.intersectObject(model)[0]
      assert.ok(hit.distance>.02&&hit.distance<.026)
    }
  }
})

test('each crown point has a pale rim, a shaded wall and a bright dome',()=>{
  const geo=carving('q'),model=new Mesh(geo)
  const {color}=geo.attributes
  for(let i=0;i<9;i++){
    const angle=i*tau/9
    const value=(r:number)=>{
      const origin=new Vector3(r*Math.sin(angle),1,r*Math.cos(angle))
      const hit=new Raycaster(origin,new Vector3(0,-1,0)).intersectObject(model)[0]
      const {a,b,c}=hit.face!
      return new Vector3(color.getX(a),color.getX(b),color.getX(c)).dot(hit.barycoord!)
    }
    assert.ok(value(.23)>.85)
    assert.ok(value(.16)<.2)
    assert.ok(value(.1)>.8)
  }
})
