import { Group, Vector3 } from 'three'
import { halfPi, tau } from '../../src/art/sculpt'
import type { Side } from '../choreography/model'
import { arc, beat, phase, ramp } from '../choreography/motion'
import { make, reveal } from '../props/frame'
import { blossom } from './glass'
import { sample, squeeze } from './index'

export function mist(root:Group){
  const cloud=new Group()
  root.add(cloud)
  cloud.name='Scent'
  const stream=make(cloud,m=>{
    for(let i=-2;i<3;i++){
      const a=i*.155
      const c=i&1?'#ff8fd9':'#ff42a3'
      const x=.054*Math.sin(i*2)
      for(const u of [.086,.229,.402,.58]){
        const z=u+.02*Math.cos(i)
        m.ball(c,[x*z,a*z,z],[.014,.016,i&1?.043:.057],[-a,x,0])
      }
    }
  })
  stream.name='Spritz'
  const puffs=Array.from({length:10},(_,i)=>{
    const puff=make(cloud,m=>{
      m.ball(i%2?'#ff67ba':'#ec338c',[0,0,0],.136)
      m.ball('#ff99d7',[0,.061,-.021],.117)
      m.ball('#ffd6e7',[0,.116,.046],.08)
      m.ball('#ed2880',[0,-.179,.07],.028)
      m.ball('#ff89cb',[0,-.131,-.133],.019)
    },'matte')
    puff.name='Puff'
    return puff
  })
  const daisies=Array.from({length:3},()=>{
    const petal=make(cloud,blossom)
    petal.name='Daisy'
    return petal
  })
  daisies[0].name='Last daisy'
  const v=new Vector3(),center=new Vector3()
  return (t:number,s:Side,lip:Vector3,aim:Vector3,head:Vector3,horse:boolean)=>{
    const little=t<.412
    const start=little?sample-.021:squeeze-.026
    const stop=little?.405:.704
    cloud.visible=t>start&&t<(little?stop:.744)
    if(!cloud.visible)return
    const gust=phase(t,start,stop)
    const dispersal=ramp(t,.543,.675)
    const swell=little?.621:1
    const distance=v.subVectors(aim,lip).length()
    const curl=phase(t,.453,.618)
    const size=swell*Math.min(1,.431+(aim.z-lip.z)*.853)*ramp(gust,0,.18)
    const open=beat(gust,0,.156,little?.36:.297,.489)
    stream.position.copy(lip)
    stream.rotation.set(-Math.atan2(v.y,Math.hypot(v.z,v.x)),Math.atan2(v.x,v.z),0,'YXZ')
    stream.visible=open>.008
    stream.scale.set(swell*open,swell*open*Math.min(1,distance),distance*open)
    center.lerpVectors(lip,aim,.758*ramp(gust,0,.197))
    center.y=Math.min(center.y+.18*size+.192*dispersal,1.423+.062*dispersal)
    center.z+=.501*dispersal
    for(let i=0;i<puffs.length;i++){
      const puff=puffs[i]
      const u=(i+.5)/puffs.length
      const lobe=beat(gust,.124*u,.147+.215*u,.347+.43*u,.509+.491*u)
      const a=u*1.206*tau+.8*curl
      const r=.188*size*(1.436-.82*u)
      puff.position.copy(center)
      puff.position.x+=s*size*(.048*Math.sin(i*2.4)+.043*curl)
      puff.position.y-=r*Math.cos(a)
      puff.position.z+=r*Math.sin(a)
      puff.rotation.x=.5*i+.68*curl
      reveal(puff,size*(.52+.584*u)*lobe)
    }
    for(let i=0;i<daisies.length;i++){
      const flower=daisies[i]
      const cycle=phase(gust,.169+i*.057,.86+i*.065)
      const a=2*i-.117+.984*cycle
      flower.position.copy(center)
      flower.position.x+=s*size*.201
      flower.position.y+=size*(i?.081+.132*Math.sin(a):-.095)+arc(cycle)*.075
      flower.position.z+=size*((i?.275:.089)*Math.cos(a)+.156*cycle)
      flower.rotation.set(-.219,s*halfPi,s*(i+cycle*4.416),'YXZ')
      const bloom=size*(i?.859:1.393)*beat(cycle,0,.172,.799,1)*(i&&little?0:1)
      if(!i&&!little){
        // One note of the fragrance takes a shortcut. The knight
        // finds it waiting at the end of the first running step.
        const over=ramp(t,.522,.627)
        const drop=ramp(t,.603,.656)
        v.set(-s*.119,1.463-.564*drop,head.z+(horse?.608:.453)-.081*(1-drop))
        flower.position.lerp(v,over)
        flower.position.y+=.286*arc(over)
        flower.rotation.z+=s*over*2.88
        reveal(flower,((1-over)*bloom+over*1.917)*(1-ramp(t,.673,.744)))
      }else reveal(flower,bloom)
    }
  }
}
