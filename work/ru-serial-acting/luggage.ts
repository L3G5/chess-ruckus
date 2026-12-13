import type {Group} from 'three'
import {flat,gold,make} from '../props/frame'
import {assembly,cherry,coal,ivory,teal} from '../ru-props/helpers'

// A pawn keeps the same belongings on the way over and at the microphone.
export function travelIron(root:Group){
  const tool=assembly(root,'Did I leave it on?')
  make(tool,m=>{
    m.lathe('#5c6677',[[0,-.118],[.142,-.118],[.155,-.102],[.151,-.084],[0,-.084]],undefined,flat,20,[1,1,.61])
    m.lathe(teal,[[0,-.086],[.15,-.086],[.139,-.069],[.096,-.017],[0,-.017]],undefined,flat,20,[1,1,.61])
    m.block(teal,[-.076,-.048,0],[.108,.093,.103],.018)
    m.tube('#f4c168',[[-.103,-.034,0],[-.088,.043,0],[.019,.051,0],[.071,-.043,0]],.023)
    m.tube(coal,[[-.114,-.044,-.004],[-.167,-.03,-.002],[-.166,-.084,.027]],.011)
    m.drum(cherry,[.035,-.014,0],.036,.039,.025)
    m.ring(gold,[.035,-.004,0],.032,.005)
    m.ball(cherry,[-.081,-.041,.057],[.014,.012,.007])
  })
  return tool
}

export function saltPacket(root:Group){
  const packet=make(root,m=>{
    m.block('#f5f2dd',[0,0,0],[.137,.161,.076],.014)
    m.block('#2155af',[0,-.014,.038],[.14,.081,.019],.005)
    m.block('#2176cf',[0,-.078,0],[.151,.028,.078],.007)
    m.block('#b6dff1',[0,.094,.003],[.151,.039,.018],.005,[.463,0,0])
    m.block(ivory,[0,-.016,.052],[.04,.04,.011],.003,[0,0,.785])
  },'matte')
  return packet
}

export function breadRoll(root:Group){
  const bread=make(root,m=>{
    m.ball('#b5521d',[0,0,0],[.112,.085,.082])
    m.ball('#f6c96b',[.019,.004,.045],[.095,.071,.052])
    for(let i=-1;i<=1;i++)m.ball('#ad5523',[.048*i,.016,.096],[.009,.037,.006],[0,0,-.343])
  })
  return bread
}
