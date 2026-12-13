import assert from 'node:assert/strict'
import {Matrix4,Vector3,Ray} from 'three'
import {Player,appearance} from '../../src/art/player.ts'
import {createPosition} from '../chess/index.ts'
import {restPose,sampleMove,variantCount} from '../choreography/index.ts'
import {wardrobe as before} from './.cache/reference/work/wardrobe/index.ts'
import {wardrobe as after} from './.cache/final/work/wardrobe/index.ts'
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{
  createElement:()=>({getContext:()=>pen}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
}})

// Test horizontal sections of the skull patch, omitting hair, nose and ears.
// An odd number of exits means the point lies inside the skull.
const ray=new Ray(new Vector3(),new Vector3(1,0,.0387))
const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
function inside(skull,q){
  const p=skull.geometry.attributes.position
  const idx=skull.geometry.index.array
  let i=0
  while(i<27&&p.getY((i+1)*44)<q.y)i++
  if(i>=27||p.getY(i*44)>q.y)return false
  ray.origin.copy(q)
  const start=i*44*6
  let hits=0
  for(let j=start;j<start+44*6;j+=3){
    a.fromBufferAttribute(p,idx[j])
    b.fromBufferAttribute(p,idx[j+1])
    c.fromBufferAttribute(p,idx[j+2])
    if(ray.intersectTriangle(a,b,c,false,hit))hits++
  }
  return hits%2!==0
}
for(const era of ['modern','medieval']){
  const totals=()=>({poses:0,ring:[0,0],tip:[0,0]})
  const summary={rest:totals(),moves:totals()}
  const q=new Vector3(),align=new Matrix4()
  for(const piece of createPosition().board){
    if(!piece)continue
    const person=appearance(piece,era)
    const model=new Player(piece,era)
    const skull=model.head.children[0].children[0]
    const patterns=[before,after].map(make=>make(person,model.face.skin).body.children[0].geometry.attributes.position)
    function check(section,pose,tilt){
      model.pose(pose,0,tilt)
      model.root.updateMatrixWorld(true)
      align.copy(skull.matrixWorld).invert().multiply(model.dress.body.matrixWorld)
      section.poses++
      for(const [i,p] of patterns.entries()){
        if(!inside(skull,q.fromBufferAttribute(p,120).applyMatrix4(align)))section.tip[i]++
        for(let k=96;k<120;k++){
          if(!inside(skull,q.fromBufferAttribute(p,k).applyMatrix4(align)))section.ring[i]++
        }
      }
    }
    for(const photo of [false,true]){
      model.setPhoto(photo?'local':undefined)
      for(const tilt of [0,.2,.32,.54,.69,.82,.99])check(summary.rest,restPose(),tilt)
      const {role}=piece
      for(let variant=0;variant<variantCount(role);variant++){
        const spec={role,distance:role==='p'?2:Math.sqrt(18),variant,seed:42+variant%2}
        for(const t of [.26,.42,.61,.74])check(summary.moves,sampleMove(spec,t),t>.5?.33:.92)
      }
    }
    model.dispose()
  }
  console.log(era,summary)
  for(const section of Object.values(summary)){
    assert.equal(section.ring[1],0)
    assert.equal(section.tip[1],0)
  }
}
