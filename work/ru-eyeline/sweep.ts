// Cast direct rays through the pupil center toward the face. Looking past
// a helmet depends on the camera, so that is tested on the board separately.
import {Mesh,Raycaster,Vector3} from 'three'
import {appearance} from '../../src/art/player'
import {createPosition} from '../chess'
import type {Face} from '../choreography/model'
import {portrait} from '../portraits'
import assert from 'node:assert/strict'

const actors=['A','B'].flatMap(board=>createPosition('bughouse',518,board as 'A'|'B').board.flatMap(p=>p?[p]:[]))
const faces:Face[]=['neutral','smile','smug','angry','sad','shock','oops','kiss','scared']
const views=[[0,0],[-7,0],[7,0],[-7,2.5],[7,2.5],[-7,-4],[7,-4],[0,2.5],[0,-4]]
const byGaze=new Map<string,Record<string,number>>()
const dir=new Vector3(0,0,-1),v=new Vector3(),r=new Raycaster()
const hits:Record<string,number>={}
let total=0,behindFace=0
const hidden:string[]=[]
for(const era of ['modern','medieval'] as const)for(const piece of actors){
  const part=portrait(appearance(piece,era))
  const [skull,features]=part.root.children as Mesh[]
  const pos=features.geometry.attributes.position
  part.root.updateMatrixWorld(true)
  const original=pos.array.slice()
  for(const face of faces){
    for(const [x,y] of views){
      part.express(face,0,x,y)
      const key=x+' '+y
      const count=byGaze.get(key)??{}
      byGaze.set(key,count)
      for(const first of [0,337]){
        const center=first+100
        v.fromBufferAttribute(pos,center)
        const z=v.z
        v.z=1
        r.set(v,dir)
        const lid=r.intersectObject(features,false)[0]?.face
        const open=lid&&lid.a>=first+52&&lid.a<first+124
        total++
        if(!open&&face!=='kiss'){
          if(hidden.length<6)hidden.push([piece.id,era,face,key,first,lid?.a].join(' '))
          count[face]=(count[face]??0)+1
        }
        const front=r.intersectObject(skull,false)[0]?.point.z??0
        if(front>z) {
          behindFace++
          hits[face]=(hits[face]??0)+1
        }
        assert.equal(pos,features.geometry.attributes.position)
      }
      part.express(face,1,x,y)
      assert.ok(pos.array.every(Number.isFinite))
      assert.ok(features.geometry.attributes.normal.array.every(Number.isFinite))
    }
  }
  part.express('neutral',0)
  assert.deepEqual(pos.array,original)
  part.dispose?.()
}
console.log('eyes checked',total,'pupil center behind skin',behindFace,hits)
console.log('unexpected eyelid occlusions',Object.values(Object.fromEntries(byGaze)).reduce((n,row)=>n+Object.keys(row).length,0))
assert.equal(behindFace,0)
assert.deepEqual(hidden,[])
