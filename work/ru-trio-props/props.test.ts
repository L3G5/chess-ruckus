import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { trios } from '../ru-trios'
import { TrioProps } from './index'
import { Cast, type Show } from './rehearse'

const moments:Partial<Record<Show['id'],number>>={
  compartment:2.324,textbook:5.642,witness:.26,portrait:4.224,promotion:.691,pony:3.483,cough:4.456,mirror:6.8,
}
class Rehearsal {
  props=new TrioProps()
  group=new Cast()
  view(){
    this.props.root.updateMatrixWorld(true)
    const all:Mesh[]=[]
    this.props.root.traverseVisible(o=>{if(o instanceof Mesh)all.push(o)})
    return all
  }
  at(id:Show['id'],time:number,seed=43,y=0){
    const scene=trios.find(s=>s.id===id)!
    const style=seed%2?'festival':'court'
    const {cast,poses,line,t}=this.group.take(scene,time,style,seed,y)
    this.props.update(id,line,t,cast,poses,style)
    return this.view()
  }
  named(name:string){
    const obj=this.props.root.getObjectByName(name)
    assert.ok(obj,name)
    return obj
  }
  dispose(){this.group.dispose();this.props.dispose()}
}
const positions=(all:Mesh[])=>all.map(o=>[o.id,...o.matrixWorld.elements])

test('Eight trios own props. Mime, invalid lines and clear hide previous scenes',()=>{
  const s=new Rehearsal()
  try{
    for(const scene of trios){
      const cue=moments[scene.id]
      assert.equal(Boolean(s.at(scene.id,cue??.32).length),!!cue,scene.id)
      s.props.clear()
      assert.equal(s.view().length,0)
    }
    assert.equal(s.props.root.children.length,8)
    const {cast,poses}=s.group.take(trios[0],.3,'festival',43)
    for(const [id,line] of [['unknown',1],['textbook',-1],['compartment',5],['mirror',1.3]] as const){
      s.at('compartment',.4)
      s.props.update(id,line,.4,cast,poses,'festival')
      assert.equal(s.view().length,0)
    }
    let count=0,freed=0
    s.props.root.traverse(o=>{
      if(o instanceof Mesh){
        count++
        o.geometry.addEventListener('dispose',()=>freed++)
      }
    })
    assert.ok(count>8)
    s.props.dispose()
    s.props.dispose()
    assert.equal(freed,count)
    assert.equal(s.props.root.children.length,0)
  }finally{s.dispose()}
})

test('Every seam and motion can be sought directly in either direction across casts',()=>{
  const s=new Rehearsal()
  try{
    for(const scene of trios)for(const seed of [42,43]){
      const {id}=scene
      for(let n=1;n<scene.lines.length;n++){
        const style=seed%2?'festival':'court'
        const {cast,poses}=s.group.take(scene,n,style,seed)
        s.props.update(id,n-1,1,cast,poses,style)
        const end=positions(s.view())
        s.props.update(id,n,0,cast,poses,style)
        assert.deepEqual(end,positions(s.view()),id+' '+n)
      }
      const t=moments[id]??.43
      const frame=positions(s.at(id,t,seed))
      s.at(id,scene.lines.length,seed)
      s.at('promotion',5.67,85-seed)
      s.at('shuttle',1.83,85-seed)
      s.at(id,.01,85-seed)
      assert.deepEqual(positions(s.at(id,t,seed)),frame,id)
    }
  }finally{s.dispose()}
})

test('A raised board supports the luggage, pane, crown and every handheld item during jumps',()=>{
  const s=new Rehearsal(),bounds=new Box3()
  try{
    const floor=.143
    for(const scene of trios)if(moments[scene.id]){
      for(const seed of [42,43])for(let j=0;j<=scene.lines.length*9;j++){
        for(const mesh of s.at(scene.id,j/9,seed,floor)){
          bounds.setFromObject(mesh,true)
          assert.ok(bounds.min.y>=floor-.00001,scene.id+' '+j+'/9')
        }
      }
    }
    s.at('compartment',0)
    const atRest=s.named('Royal luggage').position.clone()
    s.at('compartment',2.323)
    assert.ok(s.named('Royal luggage').position.y>atRest.y+.03)
    s.at('compartment',4.434)
    assert.ok(s.named('Royal luggage').position.x>atRest.x+.06)
    s.at('pony',3.536)
    assert.ok(s.named('Tassel').rotation.z>1.6)
  }finally{s.dispose()}
})

test('Two annotations and two doses arrive one at a time. Only the shutter beat lights the flash',()=>{
  const s=new Rehearsal()
  try{
    const cues=(id:Show['id'],time:number,...names:string[])=>{
      const all=s.at(id,time)
      return names.map(name=>all.some(o=>o.name===name))
    }
    for(const [id,a,b,first,second] of [
      ['textbook','First question','Second question',5.37,5.61],
      ['cough','Puzzle 1','Puzzle 2',4.232,4.487],
      ['mirror','Strawberry','Chocolate',6.4,6.69],
    ] as const){
      assert.deepEqual(cues(id,first-.29,a,b),[false,false])
      assert.deepEqual(cues(id,first,a,b),[true,false])
      assert.deepEqual(cues(id,second,a,b),[true,true])
      assert.deepEqual(cues(id,first,a,b),[true,false])
    }
    for(const t of [4.13,4.224,4.36])assert.equal(cues('portrait',t,'Flash')[0],t===4.224)
  }finally{s.dispose()}
})

test('The crown leaves the head, bounces and rests while the pawn makes the call',()=>{
  const s=new Rehearsal()
  try{
    const crown=(time:number)=>{
      s.at('promotion',time)
      return s.named('Brief reign').getWorldPosition(new Vector3())
    }
    assert.ok(crown(.69).y>crown(.51).y)
    assert.ok(crown(1.09).y<.014)
    assert.ok(crown(1.188).y>.054)
    const resting=crown(1.46)
    assert.ok(resting.distanceTo(crown(4.96))<1e-9)
    assert.equal(s.named('One more call').visible,false)
    assert.ok(resting.distanceTo(crown(5.74))<1e-9)
    assert.equal(s.named('One more call').visible,true)
  }finally{s.dispose()}
})
