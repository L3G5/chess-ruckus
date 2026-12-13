import type { Group } from 'three'
import { halfPi } from '../../src/art/sculpt'
import { accent, beat, opposite, ramp } from '../choreography/motion'
import { face, flat, gold, ink, make, reveal, ruby, sides, silk, straw, type Animate } from '../props/frame'

export function unionRep(root:Group):Animate {
  const horn=make(root,m=>{
    const y=.152
    m.block(ink,[0,.022,0],[.052,.242,.061],.018)
    m.block(ruby,[0,.079,.033],[.041,.046,.031],.008)
    m.drum(ink,[0,y,-.072],.044,.044,.043,face)
    m.drum('#ee3530',[0,y,-.041],.081,.066,.046,face)
    m.ring(gold,[0,y,-.058],.071,.007,flat)
    m.lathe(silk,[[.081,-.018],[.091,.023],[.118,.075],[.13,.088],
      [.111,.088],[.089,.043],[.068,-.006],[0,-.006]],[0,y,0],face)
    m.lathe('#f42030',[[.13,.088],[.163,.117],[.171,.132],[.157,.147],
      [.142,.143],[.111,.088]],[0,y,0],face)
    m.ring(ink,[0,y,.142],.16,.012,flat)
    m.drum('#6f1d28',[0,y,.023],.088,.068,.057,face)
    m.drum(ink,[0,y,.074],.046,.052,.079,face)
    m.drum(gold,[0,y,.12],.038,.046,.023,face)
  })
  return c=>{
    const {s,t}=c
    const turn=ramp(t,.315,.515), shout=accent(t,.129,.239,.368)
    reveal(horn,(c.human?1:.878)*beat(t,.056,.147,.706,.869))
    c.grip(horn,s)
    if(c.human)horn.position.y+=.044*(1-turn)
    if(c.plush)horn.position.z+=.017*(1-turn)
    horn.rotation.set(.013-.042*shout+.295*accent(t,.274,.407,.517),s*(.516-2.198*turn),0,'YXZ')
  }
}

function kettlebell(root:Group,large:boolean) {
  const r=large?.163:.095, y=large?-.232:-.166
  const enamel=large?'#da1634':'#009cba'
  return make(root,m=>{
    m.tube(ink,[[-.069,y*.64,0],[-.102,-.031,0],[-.079,-.004,0],[0,0,0],
      [.079,-.004,0],[.102,-.031,0],[.069,y*.64,0]],.024,9,20)
    m.drum(gold,[0,0,0],.023,.023,.152,[0,0,halfPi])
    m.lathe(enamel,[[0,-.73],[.689,-.73],[.78,-.62],[.96,-.31],[1,.05],
      [.931,.42],[.756,.69],[.426,.869],[0,.914]],[0,y,0],flat,18,[r,r,r])
    m.ring(straw,[0,y,0],r,.012)
    m.ring(ink,[0,y-.721*r,0],.69*r,.012)
    for(const side of sides)m.ring(gold,[side*.083,y*.504,0],.023,.008)
  })
}

export function heavyweight(root:Group):Animate {
  const big=kettlebell(root,true),small=kettlebell(root,false)
  return c=>{
    const {s,t}=c
    const size=beat(t,.064,.177,.753,.89)
    reveal(big,size)
    reveal(small,size)
    big.position.copy(c.palm(s,.047,c.human?.042:.016))
    small.position.copy(c.palm(opposite(s),.047,c.human?.042:.016))
    const tip=ramp(t,.158,.327)
    big.rotation.set(Math.PI*tip-.124*accent(t,.312,.381,.535),s*.043,0,'YXZ')
    small.rotation.set(-c.pitch-.37*accent(t,.592,.708,.826),-s*.291,0,'YXZ')
  }
}
