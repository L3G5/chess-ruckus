import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gestureTime} from '../choreography/motion'
import {scoreMove} from '../foley/score'
import {bat,beak,brushAt,dab,peel,receive,scrub,second,serve,stuck,woof} from './rooks'
import {answer,birdDown,late,pounce,roar,sit,squawk,stand,swat} from '../ru-king-stories/walks'

const cues=[
  ['r',12,'yardBark',woof],['r',12,'ballValve',serve],['r',12,'placard',bat],
  ['r',12,'ballValve',receive],['r',12,'ballValve',second],
  ['r',13,'billClack',beak],['r',13,'mailWing',.324],['r',13,'paper',.521],
  ['r',14,'bristles',brushAt],['r',14,'greenPrint',dab],['r',14,'greenPrint',scrub],
  ['r',14,'greenPrint',stuck],['r',14,'peel',peel],
  ['q',12,'waxFlick',.213],['q',12,'loveNotes',.338],['q',12,'loveNotes',.559],
  ['q',12,'noteSnap',.738],['q',13,'silkToe',.218],['q',13,'maskBead',.464],
  ['q',13,'crownSpring',.707],['q',14,'fanLace',.232],['q',14,'cushionPuff',.679],
  ['k',12,'pollyCheck',squawk],['k',12,'copyCheck',answer],['k',12,'perchTap',birdDown],
  ['k',13,'crestGrowl',roar],['k',13,'kittyCry',pounce],['k',13,'yarnBat',swat],
  ...stand.map(t=>['k',14,'standUp',t] as const),
  ...sit.map(t=>['k',14,'sitDown',t] as const),
  ['k',14,'standUp',late],
] as const

test('the three court players keep all their contacts on the chosen gesture clock',()=>{
  for(const [role,variant,sound,t] of cues){
    for(const seed of [0,42,43,40739])for(const duration of [433,1084,2109]){
      const spec={role,variant,distance:1,seed}
      const score=scoreMove(spec,duration)
      const close=score.hits.find(h=>h.sound===sound&&Math.abs(gestureTime(seed,h.at*1000/duration)-t)<1e-5)
      assert.ok(close&&close.attack&&close.attack>0,[role,variant,sound,t].join(' '))
      assert.ok(!scoreMove(spec,duration,false).hits.some(hit=>hit.sound===sound))
    }
  }
})
