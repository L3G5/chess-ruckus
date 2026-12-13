import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, Vector3 } from 'three'
import { Player } from '../../src/art/player'
import { player } from '../ru-acting/cast'
import { ensembleTakes } from '../ru-ensemble'
import { PlayerMark } from '../ru-ensemble-props/marks'
import { train } from '../ru-ensemble-props/props'
import { pose, stubDOM } from '../ru-ensemble-props/rehearse'
import { scoreEnsemble } from '../ru-ensemble-foley'

const [chime,latch,wheels]=ensembleTakes[0].cues

function rehearsal(){
  const root=new Group(),draw=train(root)
  const actor=new PlayerMark(),king=new PlayerMark()
  king.role='k'
  king.side=1
  const bag=root.getObjectByName('Overnight case') as Mesh,glove=root.getObjectByName('Farewell')!
  function frame(t:number,mate:boolean){
    draw(actor,king,t,mate,42)
    root.updateMatrixWorld(true)
    return bag.position.clone()
  }
  function dispose(){root.traverse(node=>{if(node instanceof Mesh)node.geometry.dispose()})}
  return {actor,bag,glove,frame,dispose}
}

test('The case leaves a stationary passenger and waves twice clear of the handle',()=>{
  const {actor,bag,glove,frame,dispose}=rehearsal()
  try{
    for(const side of [-1,1] as const)for(const role of ['n','q','b','r','p','k'] as const){
      actor.role=role
      actor.side=side
      const mate=role==='q'
      frame(chime,mate)
      assert.ok(!bag.visible)
      const start=frame(.31,mate)
      assert.ok(!glove.visible)
      const wave=(t:number)=>{
        frame(t,mate)
        assert.ok(glove.visible)
        return glove.localToWorld(new Vector3(0,.216,0)).sub(glove.getWorldPosition(new Vector3()))
      }
      const first=wave(latch),second=wave((latch+wheels)/2),last=wave(wheels)
      assert.ok(first.angleTo(second)>.5&&second.angleTo(last)>.5)
      assert.ok(Math.abs(bag.position.x)>Math.abs(start.x)+.05)
      assert.ok(bag.position.z<start.z-.05)
      const end=frame(.86,mate)
      assert.ok(Math.abs(end.x)>Math.abs(start.x)+.09)
    }
  }finally{dispose()}
})

test('The wheels settle on the latch, the two axle sounds and the extra knock in mate',()=>{
  const {actor,bag,frame,dispose}=rehearsal()
  actor.role='n'
  actor.side=1
  try{
    for(const mate of [false,true]){
      const track=scoreEnsemble(0,mate,42,1000)
      const at=track.hits.filter(hit=>hit.sound==='knock'||hit.sound==='stamp').map(hit=>hit.at)
      assert.equal(at.length,mate?3:2)
      const rest=(t:number)=>frame(t,mate).y/bag.scale.y
      const floor=rest(latch)
      assert.ok(rest(latch-.05)>floor+.01)
      for(const t of at)assert.ok(Math.abs(rest(t)-floor)<1e-6)
      for(let i=1;i<at.length;i++)assert.ok(rest((at[i-1]+at[i])/2)>floor+.01)
    }
  }finally{dispose()}
})

test('The case stays to one side of the knight emblem from the latch through the wheel knocks',()=>{
  const {actor,bag,frame,dispose}=rehearsal()
  const restore=stubDOM()
  const vertex=new Vector3(),center=new Vector3(),positions=bag.geometry.attributes.position
  try{
    for(const library of [false,true])for(const white of [false,true])for(const alternate of [false,true]){
      const knight=new Player(player('n',white,alternate),'medieval',library)
      try{
        const disc=knight.root.getObjectsByProperty('isMesh',true).find(m=>
          m instanceof Mesh&&m.geometry.type==='CircleGeometry')
        assert.ok(disc)
        for(let i=44;i<=78;i++){
          const t=i/100
          pose(knight,'medieval',0,t,true,false)
          actor.sample(knight,0,'medieval')
          frame(t,false)
          disc.getWorldPosition(center)
          let gap=Infinity
          for(let j=0;j<positions.count;j++){
            vertex.fromBufferAttribute(positions,j).applyMatrix4(bag.matrixWorld)
            gap=Math.min(gap,actor.side*(vertex.x-center.x))
          }
          assert.ok(gap>.08,`${knight.piece.id} badge at ${t} has gap ${gap}`)
        }
      }finally{knight.dispose()}
    }
  }finally{restore();dispose()}
})
