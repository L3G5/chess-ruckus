import { ExtrudeGeometry, Path, Shape } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, arc, ramp, wave } from '../choreography/motion'
import { flat, gold, make, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, walnut } from '../ru-props/helpers'
import type { Build } from './index'

export const compartment:Build=root=>{
  const valise=assembly(root,'Royal luggage')
  make(valise,m=>{
    const leather='#a84827',trim='#552833'
    m.block(leather,[0,.146,0],[.473,.286,.193],.032)
    m.block('#d3612b',[0,.145,.032],[.471,.281,.134],.029)
    m.block(trim,[0,.142,-.024],[.476,.284,.017],.007)
    for(const s of sides){
      m.block(trim,[.139*s,.146,0],[.046,.292,.205],.009)
      m.block(gold,[.14*s,.169,.106],[.068,.064,.012],.005)
      m.block(walnut,[.14*s,.173,.111],[.045,.041,.008],.003)
      m.block(amber,[.14*s,.176,.116],[.009,.037,.009],.003)
      for(const j of sides)m.block('#76362b',[s*.208,.143+j*.11,.07],[.067,.071,.062],.019)
      m.ball(gold,[s*.208,.252,.099],.009)
    }
    m.tube(walnut,[[-.072,.282,0],[-.067,.331,0],[0,.336,0],[.068,.332,0],[.074,.284,0]],.016)
    m.ring(gold,[0,.154,.107],.042,.009,flat)
    m.block(coal,[0,.154,.101],[.028,.021,.013],.003)
  })
  const tag=make(valise,m=>{
    m.tube(amber,[[0,0,0],[.013,-.004,.088],[.011,-.052,.123]],.006)
    m.block(cherry,[.012,-.103,.122],[.073,.128,.013],.014)
    m.ring(gold,[.012,-.058,.131],.011,.004,flat,10)
    m.block(ivory,[.011,-.113,.132],[.052,.052,.005],.005)
    m.block(teal,[.011,-.112,.136],[.029,.029,.004],.004,[0,0,.785])
  })
  tag.position.set(.065,.333,0)
  tag.name='Ticket'
  valise.rotation.y=-.249
  return t=>{
    const shock=accent(t,2.156,2.278,2.566)
    const creak=ramp(t,2.34,2.737)
    const bump=arc(t,2.219,2.431)+.281*arc(t,2.431,2.563)
    const swing=wave(t-2.219,1.935)*creak
    valise.position.set(.673+.081*ramp(t,2.216,2.448)+.006*swing,.006+.037*bump,.434)
    valise.rotation.z=-.117*bump
    tag.rotation.z=-.363-.854*shock+.338*swing
  }
}

export const witness:Build=root=>{
  const sash=assembly(root,'Exhibit A')
  sash.position.set(-1.68,.006,-.826)
  sash.rotation.y=.414
  make(sash,m=>{
    for(const s of sides){
      m.block(walnut,[s*.302,.563,0],[.048,1.123,.071],.009)
      m.block('#a7583a',[s*.25,.081,0],[.151,.162,.22],.011)
      m.block('#f2c179',[s*.275,.716,.017],[.024,.725,.041],.006)
      m.block('#945035',[0,.737+s*.374,.002],[.665,.061,.096],.007)
    }
    m.block('#f8d998',[0,1.107,.014],[.687,.034,.123],.009)
    m.block(ivory,[0,.355,.066],[.719,.054,.175],.011)
    m.block('#ffc780',[0,.918,.004],[.562,.031,.065],.004)
    m.block('#ffc780',[0,1.005,.004],[.024,.181,.067],.004)
    m.block('#86d9ed',[0,1.012,0],[.555,.177,.011],.004)
    m.block('#f4c875',[0,.177,0],[.57,.344,.057],.017)
    for(let i=-2;i<=2;i++)m.block('#e8a354',[i*.093,.156,.026],[.011,.311,.009],.005)
  },'wood')
  const glass=make(sash,m=>{
    const pane=new Shape()
    pane.moveTo(-.271,-.269)
    pane.lineTo(.271,-.269)
    pane.lineTo(.271,.269)
    pane.lineTo(-.271,.269)
    pane.closePath()
    const breakage=new Path()
    for(let i=0;i<18;i++){
      const a=(i+.107)*tau/18
      const r=i%2?.101:.162+.046*Math.sin(i*1.583)
      const x=r*Math.cos(a)-.024,y=r*Math.sin(a)
      if(i===0)breakage.moveTo(x,y)
      else breakage.lineTo(x,y)
      if(i%2===0){
        const crack:Point[]=[[x,y,.013],[x*1.15,y*1.19,.013],[.264*Math.cos(a),.267*Math.sin(a),.013]]
        m.tube('#286880',crack,.005,5,4,false)
      }
    }
    breakage.closePath()
    pane.holes.push(breakage)
    const shards=new ExtrudeGeometry(pane,{depth:.012,bevelEnabled:false})
    m.stamp(shards,'#87daf1')
    shards.dispose()
    m.block('#d9fafb',[-.196,.168,.013],[.022,.141,.006],.003,[0,0,-.486])
    m.block('#edfdff',[-.146,.185,.013],[.01,.098,.006],.003,[0,0,-.486])
  })
  glass.position.y=.638
  glass.name='Broken pane'
  return ()=>{}
}
