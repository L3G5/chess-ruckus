import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Matrix4, Mesh, Vector3 } from 'three'
import type { SetStyle } from '../../src/game/options'
import { street } from '../ru-street'
import { StreetProps } from './index'
import { Cast,ids,marks } from './rehearse'

class Show {
  company=new Cast()
  props=new StreetProps()

  view(){
    this.props.root.updateMatrixWorld(true)
    const all:Mesh[]=[]
    this.props.root.traverseVisible(o=>{if(o instanceof Mesh)all.push(o)})
    return all
  }
  at(id:string,t:number,style:SetStyle='festival',angle=Math.PI/2,origin?:Vector3){
    const {cast,poses,side}=this.company.take(id,t,style,43,angle)
    if(origin)for(const f of cast)f.root.position.add(origin)
    this.props.update(id,t,cast,poses,style,0,side)
    return this.view()
  }
  named(name:string){
    const item=this.props.root.getObjectByName(name)
    assert.ok(item,name)
    return item
  }
  dispose(){
    this.props.dispose()
    this.company.dispose()
  }
}

const snapshot=(models:Mesh[])=>models.map(o=>[
  o.id,...o.matrixWorld.elements,...(o.morphTargetInfluences??[]),
  ...(o.name==='Elastic'?o.geometry.attributes.position.array:[]),
])

test('Eight routines own props. Mimes, invalid cues and endpoints clear them, and disposal frees them once',()=>{
  const show=new Show()
  try{
    for(const {id} of [...street.slap,...street.mock]){
      const t=Object.hasOwn(marks,id)?marks[id as keyof typeof marks]:0
      assert.equal(show.at(id,t||.42).length>0,!!t,id)
      show.props.clear()
      assert.equal(show.view().length,0)
    }
    assert.equal(show.props.root.children.length,8)
    for(const id of ['','constructor','__proto__','what'])assert.equal(show.at(id,.475).length,0)
    for(const id of ids)for(const t of [-1,0,1,2,NaN]){
      show.at(id,marks[id])
      assert.equal(show.at(id,t).length,0)
    }
    let n=0,freed=0
    show.props.root.traverse(o=>{
      if(o instanceof Mesh){
        n++
        o.geometry.addEventListener('dispose',()=>freed++)
      }
    })
    show.props.dispose()
    show.props.dispose()
    assert.ok(n>8)
    assert.equal(n,freed)
    assert.equal(show.props.root.children.length,0)
  }finally{show.dispose()}
})

test('A rewind restores all articulations, including the stretched elastic and collapsed case',()=>{
  const show=new Show()
  try{
    for(const id of ids)for(const t of [marks[id],.483,.748]){
      const first=snapshot(show.at(id,t))
      show.at(id,.61,'court',-2.349)
      show.at('marks',.452)
      show.at(id,.17)
      assert.deepEqual(snapshot(show.at(id,t)),first,id+' '+t)
    }
  }finally{show.dispose()}
})

test('Changing board square, facing or set keeps each prop with its owner and above the board',()=>{
  const show=new Show(),shift=new Vector3(-2.5,.156,1.5),box=new Box3()
  try{
    for(const id of ids)for(const angle of [-2.42,Math.PI/2]){
      const style=angle>0?'festival':'court'
      const world=show.at(id,marks[id],style,angle).map(o=>o.getWorldPosition(new Vector3()).add(shift))
      show.at(id,marks[id],style,angle,shift).forEach((o,i)=>{
        assert.ok(o.getWorldPosition(new Vector3()).distanceTo(world[i])<1e-9,id)
      })
      for(let n=1;n<27;n++){
        for(const m of show.at(id,n/27,style,angle,shift)){
          assert.ok(m.matrixWorld.elements.every(Number.isFinite),id)
          box.setFromObject(m,true)
          assert.ok(box.min.y>=shift.y-.0001,id+' '+n+'/27')
        }
      }
    }
  }finally{show.dispose()}
})

test('Turning a long diagonal together with the viewer leaves the same composition',()=>{
  const show=new Show()
  try{
    for(const id of ids){
      const time=marks[id]
      const view=(yaw:number)=>{
        const {cast,poses,side}=show.company.take(id,time,'festival',42,-2.36,5.656,yaw)
        show.props.update(id,time,cast,poses,'festival',yaw,side)
        const undo=new Matrix4().makeRotationY(-yaw)
        return show.view().flatMap(o=>undo.clone().multiply(o.matrixWorld).elements)
      }
      const front=view(0),turned=view(2.32)
      assert.ok(front.length&&turned.length===front.length,id)
      assert.ok(turned.every((v,i)=>Math.abs(v-front[i])<1e-8),id)
    }
  }finally{show.dispose()}
})

test('The threat towers above its owner, the mask drops, and one loose feather leaves the nose and returns',()=>{
  const show=new Show()
  try{
    show.at('snowball',.782)
    const size=(name:string)=>new Box3().setFromObject(show.named(name),true).getSize(new Vector3())
    assert.ok(size('Last snow of the winter').x>2.8*size('White flag').x)
    show.at('keeper',.277)
    const mask=show.named('Goalie mask')
    const tilt=mask.rotation.x
    show.at('keeper',.427)
    assert.ok(mask.rotation.x>tilt+.532)
    assert.equal(show.at('pillow',.32).length,1)
    assert.equal(show.at('pillow',.536).length,4)
    const nose=(t:number)=>{
      show.at('pillow',t)
      const {cast}=show.company.take('pillow',t,'festival')
      return show.named('Tickle').getWorldPosition(new Vector3()).distanceTo(cast[0].head.getWorldPosition(new Vector3()))
    }
    assert.ok(nose(.745)>nose(.664)+.13)
    assert.ok(nose(.745)>nose(.841)+.13)
  }finally{show.dispose()}
})

test('A flipped score, two distinct bites, a hollow drum and a final squeak all survive a seek',()=>{
  const show=new Show()
  try{
    show.at('marks',.32)
    const card=show.named('Two and five')
    assert.ok(card.matrixWorld.elements[10]>.8)
    show.at('marks',.79)
    assert.ok(card.matrixWorld.elements[10]<-.8)
    const names=(id:string,t:number)=>show.at(id,t).map(o=>o.name)
    assert.ok(names('bublik',.496).includes('First bite'))
    assert.ok(!names('bublik',.606).includes('First bite'))
    assert.ok(names('bublik',.606).includes('Last bite'))
    assert.ok(!names('bublik',.71).includes('Last bite'))
    assert.ok(names('drum',.469).includes('Drumhead'))
    assert.deepEqual(names('drum',.797),['Brass hoops'])
    for(const t of [.235,.296,.357,.666]){
      show.at('puppet',t)
      assert.ok(show.named('Chin').rotation.x>.67)
    }
    show.at('puppet',.761)
    assert.equal(show.named('Chin').rotation.x,0)
  }finally{show.dispose()}
})
