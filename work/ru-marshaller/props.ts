import {Color,Group,Matrix4} from 'three'
import type {Point} from '../../src/art/sculpt'
import {accent,beat,ramp,TAU} from '../choreography/motion'
import {gold,ink,make,reveal,sides,type Props} from '../props/frame'
import {halt,lit,release,snuff,twang,wandAngle} from './index'
import {pilot} from './radio'

function beacon(root:Group,name:string){
  const grip=make(root,m=>{
    m.drum(ink,[0,.048,0],.039,.037,.151)
    m.drum('#10132b',[0,.113,0],.059,.059,.047)
    m.ring(gold,[0,.113,0],.058,.009)
    m.drum('#473144',[0,.407,0],.043,.045,.553)
    for(const y of [.16,.589,.654])m.drum('#ad7340',[0,y,0],.046,.046,.031)
    m.ball('#8c2538',[0,.682,0],[.042,.029,.042])
  })
  grip.name=name
  const light=make(grip,m=>{
    const red=new Color(2.4,.022,.004)
    const amber=new Color(2.8,.709,.033)
    m.drum(red,[0,.391,0],.052,.057,.542)
    for(const y of [.179,.595])m.drum(amber,[0,y,0],.059,.059,.03)
    for(const z of [-.053,.053])m.ball('#ffbc59',[0,.39,z],[.013,.189,.008])
    m.drum('#501326',[0,.652,0],.062,.062,.043)
    m.ball(amber,[0,.678,0],[.055,.045,.055])
  },'matte')
  light.name=name+' light'
  light.castShadow=false
  return {grip,light}
}

export const marshallerProps:Props={lead:pilot,partner:root=>{
  const rods=[beacon(root,'Port beacon'),beacon(root,'Starboard beacon')]
  const coil=make(root,m=>{
    const path:Point[]=[]
    for(let i=0;i<=80;i++){
      const a=i*TAU/16
      path.push([.156*Math.sin(a),.051+.898*i/80,.156*Math.cos(a)])
    }
    m.tube('#ffbd30',path,.034,10,112)
    for(const y of [.024,.976]){
      m.drum('#811a34',[0,y,0],.205,.205,.048)
      m.ring('#ffc440',[0,y,0],.201,.012)
    }
  })
  coil.name='Landing spring'
  coil.matrixAutoUpdate=false
  const place=new Matrix4()
  return c=>{
    const {t}=c
    const on=beat(t,.084,lit,.548,.607)
    const glow=beat(t,.116,lit,snuff,.517)
    for(const [i,side] of sides.entries()){
      const {grip,light}=rods[i]
      reveal(grip,on)
      grip.position.copy(c.palm(side,c.human?.015:.044,.059*on))
      if(c.human)grip.position.z+=.062*on
      grip.rotation.set(-.084,0,side*wandAngle(t))
      grip.scale.y*=1+.153*accent(t,.328,halt,.542)
      light.scale.x=light.scale.z=glow*(1+.056*accent(t,.367,halt,.432))
      light.visible=glow>.021
    }
    // The lower cap stays screwed to the board. At the top the pawn
    // outruns its own spring. The empty spring has one bounce left.
    const up=c.foot.y-c.floor
    const h=up*(1-ramp(t,release,twang))+.237*accent(t,twang,.659,.679)
    coil.visible=h>.003&&t>.55
    if(coil.visible){
      const width=ramp(h,0,.148)
      place.makeScale(width,h,width).setPosition(c.foot.x,c.floor,c.foot.z)
      coil.matrix.copy(c.root.matrix).invert().multiply(place)
      coil.matrixWorldNeedsUpdate=true
    }
  }
}}
