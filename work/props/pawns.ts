import { Group, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { bronze, face, gold, ink, make, reveal, ruby, sides, silk, straw, type Animate } from './frame'

export function manager(root:Group):Animate {
  const leather='#ab1530', piping='#6f1629'
  const bag=make(root,m=>{
    m.tube(piping,[[-.092,-.119,0],[-.089,-.016,0],[0,0,0],[.089,-.016,0],[.092,-.119,0]],.021)
    m.block(piping,[0,-.237,0],[.461,.265,.146],.035)
    m.block(leather,[0,-.238,0],[.452,.252,.162],.026)
    m.block('#ed3826',[0,-.171,.011],[.462,.135,.169],.027)
    for(const i of sides){
      m.block(gold,[.091*i,-.105,0],[.064,.028,.061],.009)
      m.block(piping,[.151*i,-.235,0],[.039,.268,.197],.011)
      m.block(gold,[.151*i,-.228,.092],[.065,.062,.022],.006)
      m.block(bronze,[.151*i,-.222,.103],[.038,.022,.01],.003)
    }
    m.block(gold,[0,-.238,.094],[.097,.065,.023],.007)
    m.drum(ink,[0,-.238,.108],.012,.012,.006,face,10)
  })
  const memo=make(bag,m=>{
    m.block(silk,[0,0,0],[.171,.21,.008],.003)
    for(let line=0;line<4;line++){
      m.block(ink,[-.007*line,.067-.026*line,.004],[.132-.014*line,.009,.003],.001)
    }
    m.drum(ruby,[.032,-.057,.005],.028,.028,.004,face,14)
  },'matte')
  return c=>{
    const {t,s,u}=c
    c.grip(bag,s)
    reveal(bag,beat(t,.049,.175,.709,.851))
    const swing=wave(u,1.5,-.073)
    bag.rotation.set(-.37+.079*swing,s*.128,-c.roll+s*(.209+.151*swing))
    // The impact of the big step sends one sheet out of the clasp.
    // The little step catches it back in the same pocket.
    const fly=phase(u,.455,.984)
    memo.position.set(s*(.134+.103*arc(fly)),-.216+.526*arc(fly),.012+.042*arc(fly))
    memo.rotation.set(-.318*wave(fly),.237*wave(fly,2),-s*.73*wave(fly))
  }
}

/** Carved faces have a separate tilting inlay. The other casts put
 * their eyes directly on the articulated head. */
export function eyewear(root:Group) {
  const mount=new Group(),offset=new Vector3()
  root.add(mount)
  return {
    mount,
    fit(actor:Figure){
      mount.position.copy(actor.head.position)
      mount.quaternion.copy(actor.head.quaternion)
      const mask=actor.mask
      if(mask) {
        mount.position.add(offset.copy(mask.position).applyQuaternion(mount.quaternion))
        mount.quaternion.multiply(mask.quaternion)
      }
    },
  }
}

export function swagger(root:Group):Animate {
  const glasses=eyewear(root)
  const shades=make(glasses.mount,m=>{
    const rim='#ffbc21'
    m.block(rim,[0,.046,0],[.455,.041,.041],.014)
    for(const s of sides){
      const x=.111*s
      m.block(rim,[x,.001,0],[.211,.151,.037],.018,[0,0,.086*s])
      m.block('#0b132b',[x,0,.019],[.184,.129,.023],.011,[0,0,.086*s])
      m.block('#58cce4',[x-.037,.013,.031],[.032,.104,.004],.002,[0,0,-.58])
      m.block('#dffbff',[x+.003,.019,.031],[.013,.087,.004],.002,[0,0,-.58])
      m.tube(rim,[[s*.213,.046,0],[s*.217,.043,-.094],[s*.191,.026,-.21],[s*.178,-.014,-.253]],.014)
    }
  },'matte')
  const cane=make(root,m=>{
    m.drum('#2e1549',[0,-.116,0],.026,.019,.519)
    m.drum(gold,[0,-.367,0],.026,.019,.065)
    m.ball(ink,[0,-.396,0],.021)
    for(const y of [-.314,.096])m.ring(straw,[0,y,0],.024,.006)
    m.drum(bronze,[0,.142,0],.037,.027,.063)
    m.ball(gold,[0,.209,0],.078)
    m.ring(straw,[0,.208,0],.078,.008)
    m.ball(ruby,[0,.278,0],[.038,.027,.038])
  })
  return (c,actor)=>{
    const {t,u,s}=c
    glasses.fit(actor)
    const slip=accent(t,.581,.775,.894)
    reveal(shades,(c.human?.877:c.plush?1.172:1)*beat(t,.069,.177,.779,.912))
    shades.position.set(0,.009-.056*slip,(c.human?.231:c.plush?.334:.079)+.006*slip)
    shades.rotation.z=-s*.48*slip
    c.grip(cane,s)
    reveal(cane,beat(t,.084,.228,.684,.84))
    const twirl=ramp(u,.263,.773)
    cane.rotation.set(-.23,0,-c.roll+s*(.395+.269*wave(u,1.5)+tau*twirl))
  }
}
