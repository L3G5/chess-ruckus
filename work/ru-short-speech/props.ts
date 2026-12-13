import { Group } from 'three'
import type { Clay } from '../../src/art/sculpt'
import { accent, beat, wave } from '../choreography/motion'
import { across, face, gold, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { leaf, palm, speech, tilt, width } from './marks'

const paper='#fff6d9', shade='#ffcd7d', edge='#9a5427', pen='#30243b'
const scarlet='#ef1737', claret='#940f30'

function page(m:Clay,i:number) {
  // The hinge is the line x=0. The paper is ruled on its face.
  const L=leaf,W=width
  m.block(i%2?shade:paper,[L/2,0,0],[L,.006,W],.002)
  m.drum(edge,[0,0,0],.004,.004,W,face,8)
  for(const s of sides){
    m.block(claret,[L/2,0,s*(W*.5-.012)],[L,.009,.013],.001)
    m.block(edge,[L/2,.0035,s*(W*.5-.029)],[L,.002,.005],.001)
  }
  if(i===5)m.drum(edge,[L,0,0],.005,.005,W,face,8)
  if(i%2)return
  for(let k=0;k<4;k++){
    const x=.047+k*.04
    const length=.342-(k===3?.112:k===1?.037:0)-(k===0?.047:0)
    const z=.172-length/2
    m.block(pen,[x,.004,z],[.013,.003,length],.001)
  }
  m.block(claret,[.048,.004,-.153],[.047,.003,.047],.001,[0,.785,0])
}

// A small wax seal and two cut ends. Both tails trail the last crease.
function ribbon(m:Clay) {
  for(const s of sides){
    m.block(claret,[0,-.113,s*.045],[.011,.217,.069],.003,[-s*.235,0,0])
    m.block(scarlet,[.006,-.111,s*.044],[.006,.218,.057],.002,[-s*.235,0,0])
    m.block(gold,[.01,-.182,s*.061],[.003,.011,.059],.001,[-s*.235,0,0])
  }
  m.drum(claret,[.006,-.034,0],.066,.066,.023,across,20)
  m.drum(scarlet,[.021,-.034,0],.057,.057,.016,across,20)
  m.ring(gold,[.031,-.034,0],.043,.005,[0,0,Math.PI/2],18)
  m.block(gold,[.032,-.034,0],[.005,.035,.035],.002,[.785,0,0])
}

const manuscript:Builder=root=>{
  const packet=new Group()
  packet.name='Short speech'
  root.add(packet)
  const panels=Array.from({length:6},(_,i)=>{
    const panel=make(packet,m=>page(m,i),'matte')
    panel.name='Leaf '+(i+1)
    return panel
  })
  const seal=make(packet,ribbon,'matte')
  seal.name='Bookmark'
  return c=>{
    const {t,s}=c
    const q=speech(t)
    const scale=c.human?.87:1
    reveal(packet,q.show/scale)
    if(!packet.visible)return
    const pitch=tilt(c.pitch,!c.human&&!c.plush)
    const sin=Math.sin(pitch),cos=Math.cos(pitch)
    const h=q.top-(c.foot.y-c.floor)
    packet.position.set(s*q.x/scale,(cos*h+sin*q.z)/scale,(cos*q.z-sin*h)/scale)
    packet.rotation.set(-pitch,-s*q.turn,0)
    // Once her lower hand catches the paper, keep the packet seated
    // in that palm all the way through her jump onto his square.
    if(t>=.314){
      const pad=palm(c.human,c.plush)
      const y=q.top-q.lower.y+pad,z=q.z-q.lower.z+pad
      packet.position.set(s*(q.x-q.lower.x)/scale,(cos*y+sin*z)/scale,(cos*z-sin*y)/scale)
      packet.position.add(c.palm(s))
    }
    packet.scale.x*=s
    panels.forEach((panel,i)=>{
      const a=q.corners[i],b=q.corners[i+1]
      panel.position.set(a.u,a.y,0)
      panel.rotation.z=Math.atan2(b.y-a.y,b.u-a.u)
    })
    const lower=q.corners[5]
    seal.position.set(lower.u+.009,lower.y,.058-.123*q.pivot)
    seal.rotation.y=.58*q.pivot
    const flap=accent(t,.24,.303,.355)-accent(t,.375,.419,.471)
    const twitch=beat(t,.628,.663,.709,.76)*wave(t-.63,16)
    seal.rotation.x=.42*flap-.78*q.snatch+.561*twitch
    seal.rotation.z=.079+.48*Math.abs(flap)+.354*Math.abs(twitch)
  }
}

export const gagOrderProps:Props={lead:manuscript}
