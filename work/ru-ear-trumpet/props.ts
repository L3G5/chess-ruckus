import { Group, Vector3 } from 'three'
import type { Clay } from '../../src/art/sculpt'
import { bronze, face, gold, ink, make, reveal, silk, type Builder, type Props } from '../props/frame'
import { horn, length, stem, thumb } from './marks'

const scarlet='#ed1234'

function receiver(m:Clay) {
  // A vertical leather grip and a brass ball joint just above the thumb.
  m.drum(ink,[0,-stem,0],.039,.038,.205)
  for(const y of [-.302,-.286,-.107])m.ring(gold,[0,y,0],.039,.009)
  m.drum(gold,[0,-.06,0],.026,.037,.106)
  m.ball(bronze,[0,0,0],.069)
  m.ring(gold,[0,0,0],.068,.009)
  m.tube(gold,[[0,0,0],[0,-.022,.071],[0,-.024,.148],[0,.009,.233],[0,.013,.253]],.031)
  m.drum(bronze,[0,.013,.242],.04,.039,.05,face)
  m.drum(ink,[0,.013,.282],.064,.037,.063,face)
  m.ring(gold,[0,.013,.295],.055,.008,[0,0,0])
  m.ring(ink,[0,.013,.309],.056,.012,[0,0,0])
}

// Turn the flare from a single profile, with a genuinely recessed throat.
function bell(m:Clay) {
  m.drum(gold,[0,.077,0],.053,.036,.099)
  m.ring(ink,[0,.096,0],.049,.012)
  m.lathe(scarlet,[[.048,.1],[.065,.164],[.102,.224],[.158,.265],[.211,.289],[.22,.302],[.211,.31]])
  m.lathe('#b00828',[[.211,.31],[.175,.28],[.108,.237],[.064,.188],[.045,.121]])
  m.drum(ink,[0,.202,0],.081,.059,.026)
  m.ring(gold,[0,.22,0],.083,.008)
  m.ring(gold,[0,.125,0],.059,.009)
  m.ring(ink,[0,.302,0],.216,.017)
  m.ring(silk,[0,.284,0],.199,.009)
  m.ring(gold,[0,.309,0],.211,length-.309)
}

const trumpet:Builder=root=>{
  const instrument=new Group()
  root.add(instrument)
  instrument.name='Ear trumpet'
  const handle=make(instrument,receiver)
  const flare=make(instrument,bell)
  handle.name='Receiver'
  flare.name='Broadcast bell'
  const axis=new Vector3(),up=new Vector3(0,1,0)
  return c=>{
    const {s,t}=c
    const q=horn(t,c.plush,!c.plush&&!c.human)
    reveal(instrument,q.size)
    if(!instrument.visible)return
    instrument.position.copy(c.palm(s))
    instrument.rotation.x=-c.pitch+(!c.plush&&!c.human?.08*Math.sin(c.pitch):0)
    const pitch=-instrument.rotation.x
    // The slide extends above the knuckles before the flare opens.
    const span=.74+.26*q.size
    instrument.position.y+=span*(stem*Math.cos(pitch)+thumb*Math.sin(pitch))
    instrument.position.z+=span*(thumb*Math.cos(pitch)-stem*Math.sin(pitch))
    handle.scale.y=span/q.size
    flare.quaternion.setFromUnitVectors(up,axis.set(s*q.dx,q.dy,q.dz))
    flare.scale.set(q.radius,1,q.radius)
  }
}

export const gossipProps:Props={lead:trumpet}
