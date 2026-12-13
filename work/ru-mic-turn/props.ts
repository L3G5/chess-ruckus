import {make,reveal,type Props} from '../props/frame'
import {flag,foam,interview,length} from './marks'

// The station's field microphone has a tapered graphite body, a white
// flag and a red foam windscreen. A dark joint separates foam and metal.
export const micTurnProps:Props={lead:root=>{
  const handle=make(root,m=>{
    const graphite='#242534',steel='#9ba5ae'
    m.lathe(graphite,[[0,-.124],[.033,-.124],[.038,-.118],[.041,.025],
      [.05,.115],[.049,.211],[.069,.228],[.067,.246],[0,.247]])
    m.ring(steel,[0,-.108,0],.037,.007)
    m.ring(steel,[0,.099,0],.05,.005)
    m.drum('#131421',[0,.226,0],.08,.06,.037)
    m.ring(steel,[0,.229,0],.078,.005)
    m.block(graphite,[0,flag,0],[.169,.111,.164],.016)
    m.block('#fff9eb',[0,flag,0],[.174,.093,.17],.012)
    for(const side of [-1,1]){
      // Four little vertical bars form the station's waveform.
      for(const [i,h] of [.027,.069,.043,.023].entries()){
        m.block(i===1?'#cf1028':graphite,[side*.086,flag,(i-1.5)*.027],[.011,h,.016],.004)
      }
    }
  },'metal')
  handle.name='Interview microphone'
  const head=make(handle,m=>{
    const profile:[number,number][]=[]
    for(let i=-8;i<=8;i++){
      const a=i*Math.PI/16
      profile.push([foam*Math.cos(a),foam*Math.sin(a)])
    }
    m.lathe('#ed1732',profile,[0,length,0],undefined,28)
    m.ring('#a40925',[0,length-.063,0],.1,.004)
  },'matte')
  head.name='Windscreen'
  return c=>{
    const q=interview(c.t,c.plush,!c.plush&&!c.human)
    reveal(handle,q.size)
    if(!handle.visible)return
    handle.position.copy(c.palm(c.s))
    handle.position.x-=q.offset*c.s
    handle.position.y+=.018
    handle.position.z+=.032
    handle.rotation.x=q.angle
  }
}}
