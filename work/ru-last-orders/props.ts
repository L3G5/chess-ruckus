import type { Clay } from '../../src/art/sculpt'
import { beat, ramp } from '../choreography/motion'
import { across, bronze, gold, ink, make, reveal, sides, straw, type Builder, type Props } from '../props/frame'
import { gate, handle, latch, post, rail, seat } from './marks'

const red='#ff1a26', white='#fffbe3'

function upright(m:Clay) {
  m.drum(ink,[0,.379,0],.047,.049,1.103)
  m.drum(bronze,[0,.531,0],.034,.045,.826)
  for(const y of [-.135,.117,.16,.66,.699,.809])m.drum(gold,[0,y,0],.055,.055,.026)
  m.ball(gold,[0,-.173,0],.057)
  m.drum(ink,[0,post,0],.192,.192,.152,across)
  for(const s of sides){
    m.drum(gold,[s*.077,post,0],.183,.183,.016,across)
    m.drum(white,[s*.088,post,0],.173,.173,.011,across)
    m.drum(red,[s*.095,post,0],.152,.152,.01,across)
    m.block(white,[s*.102,post,0],[.009,.06,.224],.004)
  }
}

function arm(m:Clay) {
  m.block(ink,[0,0,.469],[.132,.156,.937],.019)
  for(let i=0;i<7;i++){
    m.block(i%2?white:red,[0,0,.066+i*.132],[.138,.143,.132],.003)
  }
  m.block(gold,[0,0,.923],[.157,.165,.048],.015)
  m.drum(bronze,[0,rail-.017,seat],.143,.142,.029)
  m.drum(straw,[0,rail-.008,seat],.135,.145,.016)
  for(const s of sides)m.ball(straw,[s*.08,0,.92],.018)
}

const barrier:Builder=root=>{
  const mast=make(root,upright,'matte')
  const bar=make(mast,arm,'matte')
  mast.name='Last orders'
  bar.name='Turnstile'
  bar.position.y=post
  return c=>{
    const {t,s}=c
    const {stretch}=gate(t)
    const power=beat(t,.119,.205,.594,.632)
    reveal(mast,power)
    if(!mast.visible)return
    mast.position.copy(c.palm(s))
    mast.position.z+=handle
    // Let the keeper's shoulders sag independently of the rigid brass.
    if(!c.human){
      const squat=1+(stretch-1)*(c.plush?1:.68)
      const width=Math.sqrt(squat)
      mast.scale.set(power*width,power/squat,power*width)
    }
    bar.rotation.x=-1.53*(1-ramp(t,.19,latch)+ramp(t,.576,.616))
  }
}

export const lastOrdersProps:Props={partner:barrier}
