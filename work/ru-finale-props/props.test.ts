import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { finales } from '../ru-finales'
import { FinaleProps } from './index'
import { Cast, type Show } from './rehearse'

const cues:Partial<Record<Show['id'],number>>={
  'mate-p':.32,'mate-b':4.25,'mate-r':1.43,'mate-q':2.31,
  smother:1.19,scholar:.39,fool:3.33,double:4.45,rush:4.55,
  quiet:4.504,repeat:3.24,fifty:4.78,bare:4.34,resign:3.26,
}

class Rehearsal {
  group=new Cast()
  props=new FinaleProps()
  view(){
    this.props.root.updateMatrixWorld(true)
    const all:Mesh[]=[]
    this.props.root.traverseVisible(o=>{if(o instanceof Mesh)all.push(o)})
    return all
  }
  at(id:Show['id'],time:number,seed=43,shift?:Vector3){
    const scene=finales.find(s=>s.id===id)!
    const style=seed%2?'festival':'court'
    const {cast,poses,line,t}=this.group.take(scene,time,style,seed)
    this.props.root.position.set(0,0,0)
    if(shift){
      for(const f of cast)f.root.position.add(shift)
      this.props.root.position.copy(shift)
    }
    this.props.update(id,line,t,cast,poses,style)
    return this.view()
  }
  named(name:string){
    const o=this.props.root.getObjectByName(name)
    assert.ok(o,name)
    return o
  }
  dispose(){this.props.dispose();this.group.dispose()}
}
const positions=(all:Mesh[])=>all.map(o=>[o.id,...o.matrixWorld.elements])

test('Fourteen finales have props. Mime and invalid cues clear the stage, and disposal releases every mesh once',()=>{
  const s=new Rehearsal()
  try{
    for(const scene of finales){
      const t=cues[scene.id]
      assert.equal(!!s.at(scene.id,t??.41).length,!!t,scene.id)
      s.props.clear()
      assert.equal(s.view().length,0)
    }
    assert.equal(s.props.root.children.length,14)
    const {cast,poses}=s.group.take(finales[0],.457,'festival',43)
    for(const [id,line] of [['bogus',0],['fool',-1],['mate-p',1.3],['repeat',6]] as const){
      s.at('double',2.25)
      s.props.update(id,line,.56,cast,poses,'festival')
      assert.equal(s.view().length,0)
    }
    let count=0,freed=0
    s.props.root.traverse(o=>{
      if(o instanceof Mesh){
        count++
        o.geometry.addEventListener('dispose',()=>freed++)
      }
    })
    s.props.dispose()
    s.props.dispose()
    assert.ok(count>14)
    assert.equal(freed,count)
    assert.equal(s.props.root.children.length,0)
  }finally{s.dispose()}
})

test('Curtain objects stay in sync when crossing line boundaries or seeking across replays and companies',()=>{
  const s=new Rehearsal()
  try{
    for(const scene of finales)for(const seed of [42,43]){
      const style=seed%2?'festival':'court'
      const {id}=scene
      for(let n=1;n<scene.lines.length;n++){
        const {cast,poses}=s.group.take(scene,n,style,seed)
        s.props.update(id,n-1,1,cast,poses,style)
        const last=positions(s.view())
        s.props.update(id,n,0,cast,poses,style)
        assert.deepEqual(last,positions(s.view()),id+' '+n)
      }
      const t=cues[id]??.47
      const frame=positions(s.at(id,t,seed))
      s.at(id,scene.lines.length,seed)
      s.at('quiet',4.414,85-seed)
      s.at('castle',1.62,85-seed)
      s.at(id,.047,85-seed)
      assert.deepEqual(positions(s.at(id,t,seed)),frame,id)
    }
  }finally{s.dispose()}
})

test('Props follow a translated stage, both during jumps and at the floor',()=>{
  const s=new Rehearsal(),bounds=new Box3(),shift=new Vector3(-.5,.17,.5)
  try{
    for(const scene of finales)if(cues[scene.id]){
      for(const seed of [42,43]){
        const t=cues[scene.id]!
        const origin=s.at(scene.id,t,seed).map(o=>o.getWorldPosition(new Vector3()).add(shift))
        s.at(scene.id,t,seed,shift).forEach((o,i)=>{
          assert.ok(o.getWorldPosition(new Vector3()).distanceTo(origin[i])<1e-9,scene.id)
        })
        for(let i=0;i<=scene.lines.length*7;i++){
          for(const o of s.at(scene.id,i/7,seed,shift)){
            bounds.setFromObject(o,true)
            assert.ok(bounds.min.y>=shift.y-.0001,scene.id+' '+i+'/7')
          }
        }
      }
    }
  }finally{s.dispose()}
})

test('The scissors close three times. The throne travels out and comes back on exactly the same line',()=>{
  const s=new Rehearsal()
  try{
    assert.equal(s.at('mate-b',2.64).length,0)
    for(const t of [4.25,4.48,4.71]){
      s.at('mate-b',t-.094)
      assert.ok(s.named('Upper blade').rotation.z>.29)
      s.at('mate-b',t)
      assert.ok(Math.abs(s.named('Upper blade').rotation.z)<.01)
    }
    for(const [time,x] of [[1.16,-.27],[1.445,-.005],[1.73,.26],[4.3,.26],[4.57,-.005],[4.84,-.27]]){
      s.at('mate-r',time)
      const p=s.named('Miniature throne').position
      assert.ok(Math.abs(p.x-x)<1e-9&&p.z===.42)
    }
  }finally{s.dispose()}
})

test('The silk joins both gloves, tears in the middle and resolves into two separate ties',()=>{
  const s=new Rehearsal()
  try{
    const gap=(time:number)=>{
      s.at('bare',time)
      const left=s.named('Left scrap').localToWorld(new Vector3(.25,0,0))
      const right=s.named('Right scrap').localToWorld(new Vector3(-.25,0,0))
      return left.distanceTo(right)
    }
    for(const t of [0,.29,1.33,3.29,4.18])assert.ok(gap(t)<1e-9)
    assert.ok(gap(4.29)>.25)
    for(const t of [4.53,4.9,5]){
      assert.deepEqual(s.at('bare',t).map(o=>o.name).sort(),['Left bow tie','Right bow tie'])
    }
  }finally{s.dispose()}
})

test('Paper, receiver, check mark and tip arrive on cue and can be rewound',()=>{
  const s=new Rehearsal()
  try{
    const shown=(id:Show['id'],time:number,name:string)=>s.at(id,time).some(o=>o.name===name)
    for(const [id,name,t] of [['resign','Receiver',1.29],['scholar','Good mark',.45],['quiet','First tip',4.51]] as const){
      assert.ok(shown(id,t,name))
      assert.equal(shown(id,t-.23,name),false)
    }
    assert.ok(shown('mate-p',3.92,'Excuse slip'))
    assert.equal(shown('mate-p',4.255,'Excuse slip'),false)
    assert.equal(shown('quiet',4.72,'First tip'),false)
    assert.ok(shown('quiet',4.504,'Wink'))
    assert.equal(shown('quiet',4.563,'Wink'),false)
  }finally{s.dispose()}
})
