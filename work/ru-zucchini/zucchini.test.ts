import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { clearance, grip } from './envelope'
import { company } from './rig'

test('Both zucchini clear the king on e3 and knight on c3 from either seat',()=>{
  const stage=company()
  try{
    const times=[.28,.31,.35,.38,.48,.49,.517,.55,.57,.59,.62,.64,.66,.68,.7,.72,.78]
    for(const seed of [42,43,51,53]) {
      const black=seed===42||seed===51?180:135
      for(const [yaw,elevation]of [[-45,41.25],[black,55],[0,58],[180,58]]){
        for(const t of times){
          const fruit=stage.sample(seed,t,yaw*Math.PI/180,elevation*Math.PI/180)
          assert.equal(fruit.length,t>=.57&&t<=.72?2:1)
          for(const squash of fruit){
            const check=clearance(squash,[['e3',stage.king.root],['c3',stage.knight.root]])
            assert.ok(check.gap>0,[seed,yaw,t,check.name,check.gap].join(' '))
          }
        }
      }
    }
  }finally{stage.dispose()}
})

test('The first zucchini changes hands without reversing and both hands hold the second',()=>{
  const stage=company()
  try{
    for(const seed of [42,43,51,53]){
      const axis=new Vector3()
      for(const t of [.25,.37,.413,.436,.46,.482,.498,.53,.56,.755,.8]){
        const [fruit]=stage.sample(seed,t,Math.PI/4,.348)
        if(t<.562){
          const heading=new Vector3(1,0,0).transformDirection(fruit.matrixWorld)
          if(axis.lengthSq())assert.ok(heading.dot(axis)>.82)
          axis.copy(heading)
        }
        if(t<.418||t>=.495){
          const holder=t<.418||t>.74?stage.pawn:stage.queen
          for(const s of [-1,1]as const)assert.ok(grip(fruit,holder.handAnchor(s))>0,[seed,t,s].join(' '))
        }
      }
    }
  }finally{stage.dispose()}
})
