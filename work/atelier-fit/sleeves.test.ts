import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix3, Mesh, Vector3 } from 'three'
import { restPose, sampleMove, sampleReaction, sampleVictim, variantCount, type Pose } from '../choreography'
import { wardrobe } from '../wardrobe'
import { cuts, elbowAt } from './flex'

const point=new Vector3(),other=new Vector3()
const v=new Vector3(),a=new Vector3(),b=new Vector3(),normal=new Matrix3()
function vertexNormal(mesh:Mesh,index:number,out:Vector3) {
  const geometry=mesh.geometry
  out.fromBufferAttribute(geometry.attributes.normal,index)
  for(const [i,delta] of geometry.morphAttributes.normal!.entries()){
    out.addScaledVector(v.fromBufferAttribute(delta,index),mesh.morphTargetInfluences![i])
  }
  return out.applyNormalMatrix(normal.getNormalMatrix(mesh.matrixWorld))
}

test('the cloth at both elbows joins vertex for vertex, including the normals after stretching',()=>{
  let count=0,worst=0,angle=0
  for(const era of ['modern','medieval'] as const)for(const role of ['p','n','b','r','q','k'] as const){
    for(const feminine of [false,true]){
      const actor=wardrobe({era,piece:{id:'A:b2',role,color:'w'},seed:feminine?43:42,feminine},'#ba7949')
      const {body}=actor
      const check=(pose:Pose)=>{
        actor.gesture(pose)
        body.scale.y=1+.73*(pose.stretch-1)
        body.updateMatrixWorld()
        for(const pair of [1,4]){
          const [upper,lower]=body.children.slice(pair,pair+2) as Mesh[]
          for(let i=0;i<cuts;i++){
            upper.getVertexPosition(elbowAt+i,point).applyMatrix4(upper.matrixWorld)
            lower.getVertexPosition(i,other).applyMatrix4(lower.matrixWorld)
            worst=Math.max(worst,point.distanceTo(other))
            vertexNormal(upper,elbowAt+i,a)
            vertexNormal(lower,i,b)
            angle=Math.max(angle,a.distanceTo(b))
            count++
          }
        }
      }
      check(restPose())
      for(const t of [.02,.17,.33,.48,.51,.65,.75,.88,.99]){
        for(let i=0;i<variantCount(role);i++)check(sampleMove({role,distance:4,seed:i+19,variant:i},t))
        for(const kind of ['mock','slap','check','alarm','mate','cheer','select'] as const)check(sampleReaction(kind,role,42,t))
        for(const captured of ['p','n','b','r','q'] as const){
          for(const act of [{},{encore:true},{interlude:true}]){
            const spec={role,captured,distance:2,seed:feminine?44:47,...act}
            check(sampleMove(spec,t))
            if(role!=='k')check(sampleVictim({...spec,role:captured,captured:role},t))
          }
        }
      }
    }
  }
  assert.ok(count>220000)
  assert.ok(worst<1e-6,'gap '+worst)
  assert.ok(angle<1e-5,'normal mismatch '+angle)
})

test('shared sleeve fabric keeps separate bends and returns to rest after a toast',()=>{
  const person={era:'modern' as const,piece:{role:'n' as const,color:'b' as const,id:'A:b8'},seed:61,feminine:false}
  const one=wardrobe(person,'#ba7949'),two=wardrobe(person,'#ba7949')
  const weights=(arm:Mesh)=>arm.morphTargetInfluences!.slice()
  const a=one.body.children[1] as Mesh,b=two.body.children[1] as Mesh
  assert.equal(a.geometry,b.geometry)
  const before=weights(a)
  one.gesture(sampleMove({role:'n',captured:'n',distance:1,seed:42},.468))
  assert.notDeepEqual(weights(a),before)
  assert.deepEqual(weights(b),before)
  one.gesture(restPose())
  assert.deepEqual(weights(a),before)
})

test('a one-handed salute lifts just that shoulder without dragging the palm or the other hand',()=>{
  for(const era of ['modern','medieval'] as const)for(const role of ['p','n','b','r','q','k'] as const){
    const {body,gesture,handAnchor}=wardrobe({era,piece:{id:'B:d1',role,color:'b'},seed:77,feminine:role==='q'},'#bc9b81')
    const jacket=body.children[0] as Mesh
    const weights=jacket.morphTargetInfluences!
    const atRest=weights.slice()
    assert.deepEqual(atRest,[0,0])
    const left=handAnchor(-1).position.clone()
    const right=handAnchor(1).position.clone()
    const pose=restPose()
    pose.right.y=.61
    pose.right.x=-.04
    pose.right.z=.124
    gesture(pose)
    assert.equal(weights[0],0)
    assert.ok(weights[1]>.92&&weights[1]<=1)
    assert.equal(handAnchor(-1).position.distanceTo(left),0)
    assert.ok(handAnchor(1).position.distanceTo(new Vector3(.27,.98,.224))<1e-6)
    gesture(restPose())
    assert.deepEqual(weights,atRest)
    assert.equal(handAnchor(1).position.distanceTo(right),0)
  }
})
