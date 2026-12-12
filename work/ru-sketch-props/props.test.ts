import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, BufferAttribute, DynamicDrawUsage, Mesh } from 'three'
import { anecdotes } from '../anekdot'
import { SketchProps } from './index'
import { Cast } from './rehearse'

const cues:Record<string,number>={
  'office-hours':2.46,'quiet-hours':2.31,'summer-guest':1.47,'lights-out':2.46,
  'anybody-home':2.88,'to-let':1.44,'lower-bunk':.63,'curtain-call':2.86,
  'pay-talk':1.56,'moving-day':2.64,'after-dinner':2.54,'roof-leak':.57,
  'pastry-case':4.9,'counting-pawns':2.36,'anonymous':1.48,'kitchen-duty':.58,
  'monument':1.47,'screen-test':.43,'eye-test':1.37,'work-party':2.4,
  'market-day':4.85,'knitting':.55,
}

class Rehearsal {
  cast=new Cast()
  props=new SketchProps()
  named(name:string){
    const object=this.props.root.getObjectByName(name)
    assert.ok(object,name)
    return object
  }
  draw(id:string,t:number,seed=43,floor=0){
    const show=this.cast.take(id,t,seed%2?'festival':'court',seed,floor)
    this.props.update(id,show.line,show.t,show.cast,show.poses,show.style)
    return this.visible()
  }
  visible(){
    this.props.root.updateMatrixWorld(true)
    const meshes:Mesh[]=[]
    this.props.root.traverseVisible(o=>{
      if(o instanceof Mesh)meshes.push(o)
    })
    return meshes
  }
  dispose(){this.props.dispose();this.cast.dispose()}
}

const signature=(meshes:Mesh[])=>meshes.map(m=>{
  const vertices=m.geometry.attributes.position
  return [m.id,...m.matrixWorld.elements,...(vertices instanceof BufferAttribute&&vertices.usage===DynamicDrawUsage
    ? vertices.array:[])]
})

test('Sketch objects appear in 22 acts, clear on mime, and release owned geometry once',()=>{
  const s=new Rehearsal()
  try{
    assert.deepEqual(anecdotes.filter(x=>!cues[x.id]).map(x=>x.id),[
      'just-asking','solemn-oath','pas-de-deux','fork','farewell','short-or-long',
    ])
    assert.equal(Object.keys(cues).length,22)
    for(const scene of anecdotes){
      const t=cues[scene.id]
      const first=s.draw(scene.id,t??.5)
      assert.equal(Boolean(first.length),!!t,scene.id)
      s.props.clear()
      assert.deepEqual(s.visible(),[])
    }
    const {cast,poses,style}=s.cast.take('lights-out',0)
    for(const [id,line] of [['bad',0],['lights-out',-1],['lights-out',5]] as const){
      s.props.update(id,line,.43,cast,poses,style)
      assert.deepEqual(s.visible(),[])
    }
    let n=0,released=0
    s.props.root.traverse(o=>{
      if(o instanceof Mesh){
        ++n
        o.geometry.addEventListener('dispose',()=>released++)
      }
    })
    assert.ok(n>=22)
    s.props.dispose()
    s.props.dispose()
    assert.equal(released,n)
    assert.equal(s.props.root.children.length,0)
  }finally{s.dispose()}
})

test('Freshly posed hands drive every object after seeking, changing cast or replaying a line seam',()=>{
  const s=new Rehearsal()
  try{
    for(const scene of anecdotes)for(const seed of [42,43]){
      const {id}=scene
      for(let line=0;line<scene.lines.length-1;++line){
        const a=s.cast.take(id,line+1,seed%2?'festival':'court',seed)
        s.props.update(id,line,1,a.cast,a.poses,a.style)
        const before=signature(s.visible())
        s.props.update(id,line+1,0,a.cast,a.poses,a.style)
        assert.deepEqual(signature(s.visible()),before,id)
      }
      const t=cues[id]??.7
      const still=signature(s.draw(id,t,seed))
      s.draw(id,scene.lines.length,seed)
      s.draw('knitting',4.97,85-seed)
      s.draw('just-asking',.49,seed)
      assert.deepEqual(signature(s.draw(id,t,seed)),still,id)
    }
  }finally{s.dispose()}
})

test('The chess clock actually switches the running hand, button height and indicator',()=>{
  const s=new Rehearsal()
  try{
    s.draw('lights-out',0)
    const state=(time:number)=>{
      s.draw('lights-out',time)
      return ['Left','Right'].map(side=>({
        hand:s.named(side+' minute').rotation.z,
        up:s.named(side+' button').position.y,
        lit:s.named(side+' indicator').visible,
      }))
    }
    const [a,b]=state(0),[c,d]=state(2.26),[e,f]=state(2.61),[g,h]=state(4.87)
    assert.ok(a.lit&&!b.lit&&a.up>b.up)
    assert.ok(c.hand!==a.hand&&b.hand===d.hand)
    assert.ok(!e.lit&&f.lit&&e.up<f.up)
    assert.ok(e.hand===g.hand&&f.hand!==h.hand)
  }finally{s.dispose()}
})

test('Four shovels change hands, the patient keeps both paddles, and the drawer slips open',()=>{
  const s=new Rehearsal()
  try{
    assert.equal(s.draw('work-party',1.94).length,0)
    assert.equal(s.draw('work-party',2.226).length,4)
    assert.ok(s.named('Four shifts').position.x<-.38)
    assert.equal(s.draw('work-party',2.58).length,4)
    assert.ok(s.named('Four shifts').position.x>.42)
    s.draw('eye-test',1.13)
    assert.ok(s.named('Left eye').visible&&!s.named('Right eye').visible)
    s.draw('eye-test',6)
    assert.ok(s.named('Left eye').visible&&s.named('Right eye').visible)
    s.draw('moving-day',2.632)
    const z=s.named('Sock drawer').position.z
    s.draw('moving-day',3.84)
    assert.ok(s.named('Sock drawer').position.z>z+.1)
    assert.equal(s.draw('pastry-case',4.046).length,0)
    assert.ok(s.draw('pastry-case',4.65).length>0)
    assert.equal(s.draw('market-day',3.72).length,0)
  }finally{s.dispose()}
})

test('The cloth unfolds across both actors, and floor props stay on the raised board',()=>{
  const s=new Rehearsal(),bounds=new Box3()
  try{
    const span=(t:number)=>{
      s.draw('knitting',t)
      bounds.setFromObject(s.named('Eight files and then some'),true)
      return bounds.max.x-bounds.min.x
    }
    assert.ok(span(4.99)>4*span(1.52))
    const floor=.131
    for(const id of ['moving-day','market-day','kitchen-duty','curtain-call','knitting']){
      const n=anecdotes.find(x=>x.id===id)!.lines.length
      for(const seed of [42,43])for(let j=0;j<=n*12;j++){
        for(const mesh of s.draw(id,j/12,seed,floor)){
          bounds.setFromObject(mesh,true)
          assert.ok(bounds.min.y>=floor-.0001,id+' at '+j+'/12')
        }
      }
    }
  }finally{s.dispose()}
})
