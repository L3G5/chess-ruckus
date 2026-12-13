import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { createPosition } from '../chess'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { StageProps } from '../props'
import { nib, paper, signature } from './marks'

const board=createPosition().board
const styles=['court','festival','medieval','modern'] as const
const standard={role:'k',captured:'q',distance:1,seed:43} as const

test('The queen gets the whole reaction before the exit',()=>{
  assert.equal(captureName(standard),'An autograph, please')
  assert.equal(sampleVictim(standard,.451).face,'smug')
  assert.equal(sampleVictim(standard,.566).face,'oops')
  assert.equal(sampleVictim(standard,.643).face,'shock')
  assert.equal(sampleVictim(standard,.667).scale,1)
  assert.equal(sampleVictim(standard,.795).scale,0)
  assert.equal(sampleMove(standard,.795).advance,1)
  assert.ok(!sampleMove(standard,.795).forward)
  assert.equal(sampleMove(standard,.41).advance,sampleMove(standard,.666).advance)
  assert.notEqual(captureName({...standard,encore:true}),captureName(standard))
  assert.notEqual(captureName({...standard,interlude:true}),captureName(standard))
})

test('The nib touches the last ink on every set, in either order, after a rewind',()=>{
  // Only the face photo and the badge texture need a DOM.
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const context={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
  Object.assign(globalThis,{document:{
    createElement:()=>({getContext:()=>context}),
    createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
  }})
  const props=new StageProps()
  try{
    for(const style of styles)for(const seed of [42,43]){
      const make=(square:number)=>{
        const piece=board[square]!
        return style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
      }
      const king=make(seed===43?4:60),queen=make(seed===43?59:3)
      const photo=seed===42
      if(photo)for(const actor of [king,queen])actor.setPhoto('fixture')
      for(let i=-3;i<=4;i++){
        const angle=i*Math.PI/4
        const axis=new Vector3(Math.sin(angle),0,Math.cos(angle))
        const distance=i%2?Math.SQRT2:1
        const spec:MoveSpec={...standard,style,seed,distance,crowded:photo||distance>1,photo,cameraSide:angle<0?1:-1}
        const sample=(t:number,reverse=false)=>{
          props.clear()
          for(const actor of reverse?[queen,king]:[king,queen]){
            const second=actor===queen
            const pose=second?sampleVictim(spec,t):sampleMove(spec,t)
            const bearing=second?angle+(angle>0?-Math.PI:Math.PI):angle
            const advance=(second?1:pose.advance)*distance+(second?-1:1)*(pose.forward??0)
            actor.root.position.copy(axis).multiplyScalar(advance).setY(pose.lift)
            actor.pose(pose,0,photo?.63:.22,bearing,1)
            actor.root.updateMatrixWorld(true)
            props.update(spec,t,actor,pose,style,second,0)
          }
          props.root.updateMatrixWorld(true)
        }
        sample(.588)
        const page=props.root.getObjectByName('Autograph book')!
        const quill=props.root.getObjectByName('Royal quill')!
        const trace=props.root.getObjectByName('Wet ink') as Mesh
        const panel=props.root.getObjectByName('Exit pass')!
        const proof=panel.matrixWorld.toArray()
        assert.ok(new Vector3(1,0,0).transformDirection(panel.matrixWorld).dot(axis)>.99)
        const count=trace.geometry.drawRange.count
        sample(.312)
        assert.equal(trace.visible,false)
        assert.equal(panel.rotation.x,-Math.PI)
        let drawn=-1
        for(const t of [.373,.376,.389,.411,.42,.459,.468,.475,.486,.496,.498]){
          sample(t,t>.444)
          const pos=new Vector3(0,-nib,0).applyMatrix4(quill.matrixWorld)
          const {x,y}=signature(t)
          const goal=new Vector3(x,y,paper).applyMatrix4(page.matrixWorld)
          const mark=[style,seed,i,t].join(' ')
          assert.ok(goal.distanceTo(pos)<.00001,mark)
          const strokes=trace.geometry.drawRange.count
          assert.ok(strokes>drawn,mark)
          drawn=strokes
          const edge=trace.geometry.getAttribute('position')
          const a=new Vector3().fromBufferAttribute(edge,strokes/3)
          const b=new Vector3().fromBufferAttribute(edge,strokes/3+1)
          const end=a.lerp(b,.5).applyMatrix4(trace.matrixWorld)
          assert.ok(pos.distanceTo(end)<.004,mark)
        }
        assert.equal(drawn,count)
        sample(.588,true)
        assert.deepEqual(panel.matrixWorld.toArray(),proof)
        // Compare the actual props with the centres of adjacent squares.
        // The fastest corner is the far lip as the king steps into place.
        const target=axis.clone().multiplyScalar(distance).round()
        const point=new Vector3()
        for(const t of [.17,.22,.37,.49,.54,.67,.714,.746,.779,.802,.817]){
          sample(t)
          props.root.traverseVisible(o=>{
            if(!(o instanceof Mesh))return
            const vertices=o.geometry.getAttribute('position')
            for(let j=0;j<vertices.count;j+=4){
              point.fromBufferAttribute(vertices,j).applyMatrix4(o.matrixWorld)
              const x=Math.round(point.x),z=Math.round(point.z)
              if((!x&&!z)||(x===target.x&&z===target.z))continue
              if((point.x-x)**2+(point.z-z)**2<.33**2)
                assert.fail([style,seed,i,t,o.name,x,z].join(' '))
            }
          })
        }
        sample(.88)
        assert.equal(page.visible,false)
        assert.equal(queen.root.visible,false)
      }
      king.dispose()
      queen.dispose()
    }
  }finally{
    props.dispose()
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else Reflect.deleteProperty(globalThis,'document')
  }
})
