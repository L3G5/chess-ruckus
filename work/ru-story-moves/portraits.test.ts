import assert from 'node:assert/strict'
import {test} from 'node:test'
import {inside,outline} from '../ru-angle/contact'
import {Rehearsal,moments} from '../ru-serial-acting/rehearse'
import {styles,studio} from './model'
import {storyMoves} from './index'

for(const role of ['p','n','b','r','q','k'] as const)test(role+' stories leave the portrait clear even at the end of a gesture',()=>studio(()=>{
  const theatre=new Rehearsal()
  try{
    for(const [id] of storyMoves[role])for(const part of moments(role))for(const style of styles){
      for(const [seed,tilt] of [[43,.22],[6,.89],[16,.22]]){
        const {actor}=theatre.frame(id,part,.2,style,seed)
        actor.setPhoto('fixture')
        for(const t of [.05,.19,.31,.44,.55,.63,.81,.882,.92]){
          theatre.frame(id,part,t,style,seed,tilt)
          const key=[id,part,style,seed,t].join(' ')
          assert.ok(inside(actor,theatre.props.root)<.003,key+' prop')
          assert.ok(inside(actor,actor.root,true)<.003,key+' self')
          assert.ok(outline(theatre.props.root).floor>-.001,key+' floor')
        }
      }
    }
  }finally{theatre.dispose()}
}))
