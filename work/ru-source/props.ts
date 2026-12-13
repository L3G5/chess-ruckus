import {halfPi} from '../../src/art/sculpt'
import {opposite} from '../choreography/motion'
import {across, gold, ink, make, reveal, sides, silk, type Props} from '../props/frame'
import {chase, gap, turn} from './index'

const radius=.118
export const sourceProps:Props={lead:root=>{
  const steel='#dfe9ef',rubber='#172035'
  const handle=make(root,m=>{
    m.lathe(rubber,[[0,-.039],[.038,-.039],[.045,-.027],[.053,.104],[.052,.152],[0,.152]])
    m.ring(gold,[0,-.025,0],.042,.007)
    m.ring(gold,[0,.121,0],.053,.009)
    m.ring('#c51938',[0,.096,0],.052,.008)
  })
  handle.name='Microphone grip'
  const barrel=make(handle,m=>{
    m.drum(steel,[0,.25,0],.041,.042,.5)
    m.drum('#778290',[0,.75,0],.032,.032,.5)
    m.drum(ink,[0,.5,0],.045,.045,.037)
    m.drum(gold,[0,.52,0],.043,.043,.017)
  },'metal')
  barrel.name='Extension'
  barrel.position.y=.138
  const head=make(handle,m=>{
    m.block('#e31832',[0,-.177,0],[.2,.128,.198],.022)
    for(const side of sides){
      m.block(silk,[side*.1,-.177,0],[.005,.065,.066],.002,[halfPi*.5,0,0])
      m.ball(rubber,[side*.103,-.177,0],.019)
    }
    m.drum(ink,[0,-.116,0],.072,.067,.026)
    m.ring(gold,[0,-.11,0],.068,.006)
    const profile:[number,number][]=[]
    for(let i=-8;i<=8;i++){
      const angle=i*Math.PI/16
      profile.push([Math.cos(angle)*.112,Math.sin(angle)*radius])
    }
    m.lathe('#535d70',profile)
    for(let i=-4;i<=4;i++){
      m.ring(i?steel:ink,[0,i*.024,0],.112*Math.sqrt(1-(i*.024/radius)**2),i?.006:.009)
    }
    m.ring(steel,[0,0,0],.114,.005,across)
  },'metal')
  head.name='Silver microphone'
  return c=>{
    const q=chase(c.t),angle=turn(c.t)
    reveal(handle,q.live)
    if(!handle.visible)return
    handle.position.copy(c.palm(opposite(c.s)))
    handle.position.x-=c.s*.075*Math.sin(angle)
    handle.position.z+=.075*Math.cos(angle)
    handle.position.y+=.027
    // Project the true grip back onto the diagonal. Aim the grille
    // independently of the arm. At the last stop y equals its radius.
    const pivot=handle.position
    const y=.838-.222*q.out-.334*q.down+.51*q.up+(radius-.616)*q.floor
    const z=.687+.389*q.out-.077*q.down-.094*q.up+(gap-1.135)*q.floor
    const rise=y-pivot.y, run=z-pivot.z*Math.cos(angle)+c.s*pivot.x*Math.sin(angle)
    const length=Math.max(.431,Math.hypot(rise,run))
    handle.rotation.set(Math.atan2(run,rise),-c.s*angle,0,'YXZ')
    // The barrel starts at the collar and ends inside the red block.
    barrel.scale.y=length-.355
    head.position.y=length
  }
}}
