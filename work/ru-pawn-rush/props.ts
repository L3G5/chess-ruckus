import { Vector3 } from 'three'
import { tau, type Clay, type Point } from '../../src/art/sculpt'
import { panel, shape } from '../wardrobe/cut'
import { accent, arc, beat, ramp, wave } from '../choreography/motion'
import { bronze, gold, make, reveal, silk, sides, straw, type Builder } from '../props/frame'

const rose='#dc1150', wine='#8b103d', satin='#ff5685'

function pleats(m:Clay) {
  const gather=(point:Point,a:number):Point=>{
    const [x,y,z]=point
    const u=Math.hypot(x,z)/.44, crimp=u*u*Math.cos(15*a)
    return [x*(1+.038*crimp),y+.029*crimp,z*(1+.038*crimp)]
  }
  shape(m,wine,[[-.042,.137],[-.11,.406],[-.113,.432]],90,gather)
  shape(m,silk,[[-.113,.432],[-.091,.443],[-.077,.398]],90,gather)
  shape(m,rose,[[-.077,.398],[-.067,.424],[-.06,.424],[-.014,.29],[.007,.158],[.021,.117]],90,gather)
  shape(m,gold,[[-.048,.398],[-.036,.365]],90,gather)
  shape(m,wine,[[-.011,.181],[.032,.157],[.023,.107]],36)
}

/** Two hollow ribbon loops with rolled satin edges. */
function bow(m:Clay) {
  for(const side of sides) {
    const fold=(i:number,j:number):Point=>{
      const a=tau*j/32,v=(i-3)/3,u=.5-.5*Math.cos(a)
      const width=.031+.082*u
      return [side*(.011+.233*u+.022*v*u),.059*u+v*width,
        Math.sin(a)*(.054+.018*u-.012*Math.cos(Math.PI*v))]
    }
    panel(m,rose,7,32,fold,true,side!==1)
    panel(m,wine,7,32,fold,true,side===1)
    for(const row of [0,6])m.tube(satin,Array.from({length:33},(_,i)=>fold(row,i)),.006,5,32,false)
  }
  m.ball(wine,[0,0,0],[.062,.066,.069])
  m.block(rose,[0,0,0],[.087,.135,.141],.033)
  m.block(gold,[0,0,0],[.022,.138,.144],.009)
}

export const tutu:Builder=root=>{
  const skirt=make(root,pleats,'matte')
  const knot=make(root,bow)
  skirt.name='Pleated tutu'
  knot.name='Loose bow'
  const top=new Vector3()
  return (c,actor)=>{
    const {s,t,human,plush}=c
    const spin=beat(t,.14,.393,.496,.775)
    const flight=ramp(t,.402,.784)
    const settle=accent(t,.79,.834,.898)
    const waist=human?.27:plush?.242:.271
    const size=beat(t,.063,.232,.783,.926)
    const radius=size*(human?1.04:.916)+.057*spin
    skirt.visible=size>.005
    skirt.scale.set(radius,(1-.47*spin)*size,radius)
    skirt.rotation.y=s*(.31*wave(t)-.227*spin)
    skirt.position.y=waist
    // At the back of the turn the bow shakes loose. Keep it clear of
    // the hair and of the separate helmet ridge on its way to the crown.
    top.set(0,plush?.263:human?(c.style==='modern'?.231:.259):.211,human||plush?0:-.046)
      .applyQuaternion(actor.head.quaternion).add(actor.head.position)
    const climb=ramp(t,.404,.673)
    const across=ramp(t,.528,.779)
    knot.position.set(.057*s*flight,waist+(top.y-waist)*climb+.18*arc(flight)+.043*settle,
      -.227*size-.126*arc(flight)+(top.z+.227*size)*across)
    knot.rotation.set(-.37,Math.PI*s*(1-flight),s*(.348*flight+.51*arc(flight)-.193*settle),'YXZ')
    reveal(knot,(.74+.28*flight)*beat(t,.107,.242,.865,.982))
  }
}

function door(m:Clay,side:number) {
  const enamel='#097789',edge='#063450',inset='#06415c'
  m.block(edge,[0,0,0],[.249,.608,.059],.015)
  m.block(enamel,[0,0,.021],[.231,.59,.034],.01)
  m.block(inset,[0,.161,.037],[.172,.197,.015],.018)
  for(const s of sides){
    m.block(gold,[s*.108,0,.039],[.012,.578,.013],.003)
    m.block(straw,[s*.033,.206,.052],[.032,.108,.02],.009,[0,0,s*.82])
    m.block(bronze,[0,s*.285,.04],[.22,.014,.015],.004)
  }
  m.block(straw,[0,.158,.052],[.034,.109,.019],.007)
  m.block(gold,[-side*.117,0,.01],[.02,.606,.076],.008)
  m.tube(gold,[[-.098,0,-.024],[-.093,0,-.096],[0,0,-.101],[.093,0,-.096],[.098,0,-.024]],.014)
  for(let i=0;i<3;i++)m.block(inset,[0,-.221+i*.033,.038],[.131,.017,.012],.005)
}

export const liftDoors:Builder=root=>{
  const leaves=sides.map(s=>({s,leaf:make(root,m=>door(m,s))}))
  for(const {leaf} of leaves)leaf.name='Lift door'
  const palm=new Vector3()
  return c=>{
    const {t,pitch}=c
    const split=beat(t,.313,.487,.858,.931)
    const tear=ramp(t,.542,.793)
    const bounce=accent(t,.792,.846,.919)
    const size=beat(t,.126,.179,.844,.909)
    const inset=c.human?.058:c.plush?.029:.014
    for(const {s,leaf} of leaves){
      const loose=c.s===s
      const turn=loose?2.97*tear+.304*bounce:-.371*tear-.141*bounce
      leaf.rotation.set(-pitch*(.69+.31*split),s*split*(.228+.31*arc(tear)),s*turn,'XYZ')
      const grip=c.palm(s,0,.018,palm)
      // One fist slides along the brass rail as the loose panel rolls over.
      const out=.072*split*(loose?1-2*tear:1)-(1-split)*inset
      leaf.position.set(s*out,0,.111).applyQuaternion(leaf.quaternion)
        .multiplyScalar(size).add(grip)
      reveal(leaf,size*(c.plush?.91:.95))
    }
  }
}
