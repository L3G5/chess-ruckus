import { ExtrudeGeometry, Group, Shape, Vector3 } from 'three'
import { halfPi, tau, type Clay, type Point } from '../../src/art/sculpt'
import { accent, arc, beat, clamp, opposite, phase, ramp, wave } from '../choreography/motion'
import {
  across, bronze, face, flat, gold, ink, make, reveal, ruby, sides, silk, straw,
  type Animate, type PropFrame, type Props,
} from './frame'

export const encores:Record<string,Props>={
  pn:{lead:sugar}, pb:{lead:clockwork}, pq:{lead:camera},
  np:{partner:batons}, nb:{shared:splash},
  bn:{lead:watch}, br:{shared:exhaust},
  rb:{shared:change}, rr:{lead:bolt}, rq:{shared:carpet},
  qn:{lead:perfume}, qb:{lead:slate},
  kn:{lead:tooth}, kq:{lead:budget},
}

export function wheel(root:Group):Animate {
  const rim=make(root,m=>{
    m.ring('#2b2030',[0,0,0],.19,.028,flat,32)
    m.ring('#843c22',[0,0,0],.191,.023,flat,32)
    m.ring('#d78947',[0,0,.014],.183,.01,flat,32)
    for(let i=0;i<3;i++) {
      const theta=tau*i/3
      m.block('#eee1c8',[Math.sin(theta)*.101,-Math.cos(theta)*.101,0],[.033,.16,.013],.006,[0,0,theta])
      m.ball(ink,[Math.sin(theta)*.146,-Math.cos(theta)*.146,.005],.009)
    }
    m.drum(ink,[0,0,0],.069,.058,.04,face)
    m.ring(gold,[0,0,.022],.058,.007,flat)
    m.ball(ruby,[0,0,.024],[.047,.047,.02])
  })
  const right=new Vector3()
  return c=>{
    const {t}=c
    const span=right.copy(c.palm(1)).sub(c.palm(-1))
    rim.position.copy(c.between(0,0))
    rim.position.z+=c.human?.017:.04
    rim.rotation.set(-.32,0,Math.atan2(span.y,span.x))
    reveal(rim,clamp(span.length()/.38,.85,1.08)*beat(t,.262,.404,.539,.631))
  }
}

export function microphone(root:Group):Animate {
  const mic=make(root,m=>{
    m.drum(ink,[0,.004,0],.043,.03,.235)
    m.ring(gold,[0,-.096,0],.031,.006)
    m.ring(gold,[0,.102,0],.042,.009)
    m.block(ruby,[0,.11,0],[.13,.078,.115],.016)
    for(const s of sides)m.block(silk,[0,.111,.057*s],[.037,.037,.006],.002,[0,0,.785])
    m.ball('#6c7277',[0,.215,0],[.089,.099,.089])
    for(let i=-3;i<=3;i++)m.ring(i?'#afb1b3':ink,[0,.215+i*.022,0],.09*Math.sqrt(1-(i*.22)**2),i?.004:.01)
  })
  return c=>{
    const {t,s}=c
    c.grip(mic,s)
    reveal(mic,beat(t,.094,.204,.52,.605))
    mic.position.z+=.035
    mic.rotation.set(.92+.413*ramp(t,.211,.441),0,.157*s)
  }
}

export function stamp(root:Group):Animate {
  const wood=make(root,m=>{
    m.lathe('#95411d',[[0,-.088],[.069,-.088],[.07,-.071],[.044,-.063],[.034,-.041],
      [.032,.049],[.041,.083],[.068,.114],[.078,.136],[.067,.153],[.043,.163],[0,.166]])
    m.block('#b75120',[0,-.105,0],[.299,.055,.164],.013)
  },'wood')
  make(wood,m=>{
    m.ring(gold,[0,.09,0],.045,.007)
    m.ring(bronze,[0,-.071,0],.069,.006)
    m.block(straw,[0,-.121,0],[.302,.013,.167],.006)
    m.block(ink,[0,-.146,0],[.283,.036,.15],.008)
    m.block('#e81f32',[0,-.171,0],[.264,.021,.141],.006)
    m.block('#e81f32',[0,.164,0],[.067,.015,.038],.006)
  })
  return c=>{
    const {s,t}=c
    const press=beat(t,.363,.479,.538,.621)
    c.grip(wood,s)
    wood.position.z+=.026-.074*press
    wood.rotation.set(-c.pitch-.217*(1-press),-.717+.423*press,-c.roll-.156*s*(1-press))
    reveal(wood,beat(t,.114,.228,.559,.665))
  }
}

function sugar(root:Group):Animate {
  const lump=make(root,m=>{
    m.block('#f9f4eb',[0,0,0],[.148,.143,.149],.013)
    // Small facets catch the light along the cut edges of the sugar.
    for(let i=0;i<34;i++) {
      const x=.068*wave(i,.37), y=.067*wave(i,.64,.21), z=.068*wave(i,.17,.08)
      const p:Point=i%3===0?[x,y,.071]:i%3===1?[x,.068,z]:[i%2?.072:-.072,y,z]
      m.ball(i%2?'#d5d8dc':'#ffffff',p,.007)
    }
  },'matte')
  return c=>{
    const {s,t}=c
    reveal(lump,beat(t,.129,.214,.458,.501))
    lump.position.copy(c.palm(s,.036,.03))
    lump.position.y+=(c.plush?.133:c.human?.113:.107)*lump.scale.y
    lump.rotation.set(-.08,-.39*s,-.084*s)
  }
}

function clockwork(root:Group):Animate {
  const key=make(root,m=>{
    m.drum(bronze,[0,0,.127],.031,.044,.22,face)
    m.drum(gold,[0,0,.178],.042,.042,.113,face)
    m.block(bronze,[0,0,.249],[.057,.057,.047],.006)
    for(const z of [.086,.112,.224]) m.ring(straw,[0,0,z],.044,.008,flat)
    m.ball(gold,[0,0,.01],[.074,.081,.041])
    for(const s of sides) {
      m.ring(gold,[0,s*.116,0],.092,.026,flat)
      m.ring(straw,[0,s*.116,.018],.095,.006,flat)
      m.ring(bronze,[0,s*.116,-.014],.087,.007,flat)
    }
    m.ball(ruby,[0,0,-.029],[.037,.037,.019])
  },'metal')
  return c=>{
    const {s,t}=c
    const turn=phase(t,.286,.501)
    reveal(key,beat(t,.154,.244,.502,.566))
    key.scale.z*=.84
    key.rotation.set(.322,-s*.57,-s*turn*tau)
    // The fist describes the circle of the top loop. Subtract its radius
    // to locate the shaft rather than swinging the whole key in a circle.
    key.position.set(0,-.116,.04).multiplyScalar(key.scale.x)
      .applyQuaternion(key.quaternion).add(c.palm(s,.035,.006))
  }
}

function camera(root:Group):Animate {
  const silver='#d2d6d7', leather='#221e20'
  const body=make(root,m=>{
    m.block(leather,[0,0,0],[.405,.228,.143],.029)
    for(const s of sides) {
      m.block(silver,[0,.098*s,0],[.412,.047,.145],.015)
      m.drum(leather,[s*.154,.126,0],.037,.041,.019)
      m.drum(silver,[s*.154,.139,0],.033,.033,.009)
      m.block('#393135',[s*.16,-.004,.068],[.069,.15,.028],.013)
    }
    m.block(silver,[0,.104,0],[.156,.088,.127],.018)
    m.block(ink,[0,.119,0],[.074,.052,.15],.008)
    m.block('#577694',[0,.119,.077],[.056,.03,.007],.003)
    m.drum(leather,[0,-.006,.102],.102,.114,.077,face)
    m.ring(silver,[0,-.006,.115],.101,.008,flat)
    m.drum('#434047',[0,-.006,.155],.094,.095,.05,face)
    m.ring(silver,[0,-.006,.181],.085,.009,flat)
    m.drum(ink,[0,-.006,.189],.078,.079,.016,face)
    m.ball('#193754',[0,-.006,.194],[.065,.065,.027])
    m.ball('#89d2dd',[-.026,.021,.217],[.011,.022,.004],[0,0,-.56])
    m.ball(ruby,[.127,.056,.086],.015)
    m.drum(ink,[0,.168,0],.022,.031,.053)
    m.drum(silver,[0,.245,.002],.089,.032,.073,face)
    m.ring('#fffcef',[0,.245,.041],.086,.008,flat)
    m.ball('#f6f0d9',[0,.245,.049],.039)
  })
  const light=make(body,m=>{
    m.ball('#ffffff',[0,0,0],.089)
    for(let i=0;i<8;i++){
      const a=tau*i/8
      m.ball('#fff8af',[.127*Math.sin(a),.127*Math.cos(a),0],[.016,i%2?.065:.097,.019],[0,0,-a])
    }
  },'matte')
  light.castShadow=false
  light.position.set(0,.245,.071)
  light.rotation.y=-.84
  return c=>{
    const {t}=c
    const flash=accent(t,.475,.501,.54)
    reveal(body,beat(t,.136,.232,.561,.65))
    body.position.copy(c.between(0,0))
    body.position.z+=(c.plush?.12:c.human?.07:.09)*body.scale.z
    body.rotation.set(.064-.106*flash,0,.061*flash)
    reveal(light,flash)
  }
}

function batons(root:Group):Animate {
  const rods=sides.map(()=>make(root,m=>{
    m.drum(ink,[0,0,0],.038,.036,.214)
    for(const y of [-.104,.091])m.drum('#e5dce0',[0,y,0],.044,.044,.023)
    m.drum('#ff3609',[0,.265,0],.036,.049,.331)
    for(const y of [.139,.354,.388])m.drum('#ffbe45',[0,y,0],.047,.047,.019)
    m.drum('#541e2a',[0,.433,0],.039,.041,.023)
    m.ball('#ffd97d',[0,.445,0],[.034,.016,.034])
  }))
  return (c,actor)=>{
    sides.forEach((s,i)=>{
      const rod=rods[i]
      c.grip(rod,s)
      const roll=actor.handAnchor(s).rotation.z
      rod.rotation.set(.034,0,c.human?
        s*(-1.39+1.43*(accent(c.t,.154,.268,.352)+accent(c.t,.351,.45,.504))):roll)
      reveal(rod,beat(c.t,.062,.148,.5,.569))
    })
  }
}

/** Start the spray near the mane. Each bead follows its own short arc
 * in world space, landing near the bishop's raised hands. */
function splash(root:Group) {
  const drops=Array.from({length:11},(_,i)=>make(root,m=>{
    m.ball(i%2?'#179ad7':'#70d4f5',[0,0,0],[.034,.057,.034])
    m.ball('#d6f8ff',[-.011,.017,.026],[.009,.017,.009])
  }))
  return (a:PropFrame,b:PropFrame)=>{
    const t=a.t
    drops.forEach((drop,i)=>{
      const start=.382+.01*i, u=phase(t,start,start+.118)
      reveal(drop,beat(u,0,.18,.75,1)*(.83+.16*(i%3)))
      const scatter=arc(u), theta=i*2.4
      drop.position.copy(a.head).lerp(b.head,.131+.88*u)
      drop.position.y+=.16+.22*scatter+.099*Math.cos(theta)-.16*u*u
      drop.position.x+=Math.sin(theta)*(.152+.202*scatter)
      drop.position.z+=Math.cos(theta)*(.134+.185*scatter)
      drop.rotation.set(.58*Math.cos(theta),0,Math.sin(theta)*.79*(1-u))
    })
  }
}

function watch(root:Group):Animate {
  const chain=make(root,m=>{
    for(let i=0;i<7;i++)m.ring(gold,[0,-i*.024,0],.017,.005,[0,i%2?.91:-.37,0],10)
    m.ring(bronze,[0,-.183,0],.026,.007,flat)
    m.drum(straw,[0,-.208,0],.019,.022,.037)
  },'metal')
  // A two-sided dial keeps the hypnotist's watch legible from both seats.
  const casework=make(chain,m=>{
    m.drum(gold,[0,0,0],.122,.122,.04,face,34)
    for(const s of sides) {
      m.ring(straw,[0,0,.021*s],.113,.012,flat,34)
      m.ring(bronze,[0,0,.022*s],.1,.006,flat,34)
    }
  },'metal')
  casework.position.y=-.332
  make(casework,m=>{
    m.drum('#fff7da',[0,0,0],.099,.099,.051,face)
    for(const s of sides) {
      for(let i=0;i<12;i++) {
        const a=tau*i/12
        m.block(ink,[-.084*Math.sin(a),.084*Math.cos(a),.026*s],[.007,i%3?.012:.021,.004],.002,[0,0,a])
      }
      m.tube(ink,[[-.041,.046,.029*s],[0,0,.03*s],[.068,.034,.029*s]],.007,6,2)
      m.ball(ruby,[0,0,.033*s],.013)
    }
  },'matte')
  return c=>{
    const swing=wave(phase(c.t,.198,.596))
    reveal(chain,beat(c.t,.105,.178,.539,.605))
    c.grip(chain,c.s)
    chain.position.z+=.079*chain.scale.z
    chain.rotation.set(-.204,-.049,-c.roll+.443*c.s*swing)
    casework.rotation.set(-.084,-1.1+.324*swing,0,'YXZ')
  }
}

function exhaust(root:Group) {
  // The tower leaves the smoke behind. Keeping the plumes on the board
  // avoids compressing them with the disappearing actor's scale.
  const puffs=Array.from({length:7},(_,i)=>make(root,m=>{
    const r=i? .108:.145
    m.ball('#d5cbba',[0,0,0],[r,.81*r,r])
    m.ball('#fff5d3',[.58*r,.29*r,.1*r],.67*r)
    m.ball('#f4ead9',[-.29*r,.35*r,-.45*r],.77*r)
    m.ball('#fff4e9',[-.42*r,.37*r,.32*r],.68*r)
  },'matte'))
  return ({t}:PropFrame,b:PropFrame)=>{
    puffs.forEach((puff,i)=>{
      const u=phase(t,.482+.013*i,.637+.011*i)
      const a=i*2.4, radius=i===0?0:.103+(.48-.034*i)*u
      const y=Math.max(0,b.foot.y-b.floor)
      const trail=i<3?.05+.145*u:Math.min(y,.072+y*(i-2)*.206)
      puff.position.set(b.foot.x+radius*Math.sin(a),b.floor+trail,b.foot.z+radius*Math.cos(a))
      puff.rotation.y=a+u*.61
      reveal(puff,beat(u,0,.21,.582,1)*(1+.36*u))
    })
  }
}

function mint(m:Clay) {
  m.drum('#d98a22',[0,0,0],.077,.077,.025,face)
  m.drum('#ffce37',[0,0,0],.068,.068,.031,face)
  for(const s of sides) {
    m.ring(straw,[0,0,s*.013],.068,.008,flat,18)
    m.tube(bronze,[[-.036,.017,s*.018],[-.024,-.006,s*.018],[0,.022,s*.018],
      [.024,-.006,s*.018],[.036,.017,s*.018]],.007,5,6)
    m.block(bronze,[0,-.025,s*.018],[.062,.009,.007],.002)
  }
}

function change(root:Group) {
  const coins=Array.from({length:6},()=>make(root,mint,'metal'))
  const palm=new Vector3()
  return (a:PropFrame,b:PropFrame)=>{
    const {t}=a
    palm.copy(a.palm(a.s,.029,.048)).applyMatrix4(a.root.matrix)
    palm.y+=.112
    coins.forEach((coin,i)=>{
      const start=.501+i*.017, angle=i*2.4
      const u=phase(t,start,start+.092)
      const v=phase(t,start+.092,start+.121)
      coin.position.copy(b.head).lerp(palm,.17+.83*u)
      coin.position.x+=Math.cos(angle)*(.062+.126*arc(u))
      coin.position.z+=Math.sin(angle)*(.051+.092*arc(u))
      coin.position.y+=.121*arc(u)+.049*arc(v)
      coin.rotation.set(i+.21+4.29*u,angle+u*3,5*u)
      reveal(coin,ramp(u,0,.29)*(1-ramp(v,.067,1))*(i%2?.75:.966))
    })
  }
}

function bolt(root:Group):Animate {
  const steel='#abb6c1', bright='#dfe5e1'
  const screw=make(root,m=>{
    m.drum(steel,[0,.025,0],.04,.038,.255)
    m.drum('#667584',[0,.116,0],.085,.076,.017)
    m.drum(bright,[0,.158,0],.082,.084,.077,flat,6)
    m.drum(steel,[0,.2,0],.076,.082,.009,flat,6)
    m.drum('#303141',[0,.205,0],.042,.042,.005,flat,6)
    const thread:Point[]=[]
    for(let i=0;i<=48;i++){
      const a=tau*i/8
      thread.push([.043*Math.sin(a),-.104+i*.0043,.043*Math.cos(a)])
    }
    m.tube(bright,thread,.007,6,62)
  })
  return c=>{
    const {s,t}=c
    c.grip(screw,s)
    screw.position.z+=c.plush?.043:.032
    screw.rotation.set(.376,-s*.41,-s*.387)
    reveal(screw,beat(t,.603,.694,.812,.888))
  }
}

/** Rolling end, free span and the short fold lifted by the rook. This is
 * laid out relative to the actual hand height and queen's square, so it
 * follows file and rank captures at either end of the board. */
function carpet(root:Group) {
  const wine='#990628', red='#ce1130'
  function hem(m:Clay) {
    m.block(wine,[0,0,.5],[.58,.014,1.004],.004)
    m.block(red,[0,.006,.5],[.503,.008,1],.003)
    for(const s of sides) {
      m.block(straw,[s*.267,.008,.5],[.021,.005,1],.002)
      m.block('#faad39',[s*.227,.011,.5],[.008,.004,1],.001)
    }
  }
  const fold=make(root,hem,'matte'), cloth=make(root,hem,'matte')
  const rod=make(root,m=>{
    m.drum(wine,[0,0,0],.032,.032,.596,across)
    for(const s of sides)m.ball(gold,[s*.312,0,0],.036)
  })
  const roll=make(root,m=>{
    m.drum(red,[0,0,0],.085,.085,.579,across)
    for(const s of sides) {
      m.drum(gold,[s*.267,0,0],.086,.086,.019,across)
      m.drum(wine,[s*.291,0,0],.083,.083,.007,across)
      m.ring('#ee5054',[s*.295,0,0],.058,.006,[0,halfPi,0])
      m.drum(straw,[s*.298,0,0],.031,.031,.016,across)
    }
  })
  return (a:PropFrame,b:PropFrame)=>{
    const {t}=a
    const lay=beat(t,.229,.393,.448,.525)
    const deck=beat(t,.218,.308,.458,.536)
    reveal(root,beat(t,.153,.259,.559,.657))
    root.position.copy(a.between(.027,.012)).applyMatrix4(a.root.matrix)
    const dx=b.foot.x-root.position.x,dz=b.foot.z-root.position.z
    root.rotation.y=Math.atan2(dx,dz)
    const length=.126+lay*Math.min(1.29,Math.hypot(dx,dz)+.307)
    const corner=Math.min(.164,length*.74)
    const height=(root.position.y-a.floor-.017)*deck
    fold.rotation.x=Math.atan2(height,corner)
    fold.scale.z=Math.hypot(corner,height)
    cloth.position.set(0,-height,corner)
    cloth.scale.z=length-corner
    rod.rotation.x=-lay*5
    roll.scale.y=roll.scale.z=1-.549*lay
    roll.position.set(0,.078*roll.scale.y-height,length)
    roll.rotation.x=lay*12
  }
}

function perfume(root:Group):Animate {
  const pink='#ee3575'
  const vial=make(root,m=>{
    m.lathe(pink,[[0,-.078],[.064,-.078],[.092,-.064],[.109,-.031],
      [.116,.023],[.104,.083],[.071,.111],[.042,.119],[.04,.146],[0,.146]],flat,flat,12)
    m.ring('#a60051',[0,-.05,0],.1,.009)
    m.ring(gold,[0,-.063,0],.091,.007)
    m.ring('#ff96ba',[0,.087,0],.094,.009)
    m.ball('#ffbbdb',[-.091,.062,.043],[.012,.033,.015],[0,-.09,-.41])
    m.drum(gold,[0,.136,0],.045,.058,.047)
    m.ring(straw,[0,.157,0],.045,.006)
    m.drum(ink,[0,.172,0],.019,.019,.033)
    for(let i=0;i<4;i++){
      const a=i*halfPi, x=.111*Math.sin(a),z=.111*Math.cos(a)
      m.ball('#a40345',[x,.02,z],[.046,.059,.009],[0,a,0])
      m.block(gold,[x*1.081,.019,z*1.081],[.042,.042,.009],.004,[0,a,.785])
    }
  })
  const top=make(vial,m=>{
    m.drum(gold,[0,0,0],.037,.039,.046)
    m.ring(bronze,[0,.015,0],.037,.004)
    m.drum(straw,[0,0,.046],.015,.021,.032,face)
    m.drum(ink,[0,0,.064],.01,.01,.007,face)
  },'metal')
  const mist=Array.from({length:7},(_,i)=>make(top,m=>{
    m.ball(i%2?'#f6b7e7':'#ff6bac',[0,0,0],[.017,.014,.034])
    m.ball('#ffdee2',[.023,.016,.036],.011)
  }))
  return c=>{
    const {s,t}=c
    const press=beat(t,.433,.479,.512,.555)
    c.grip(vial,s)
    vial.position.z+=c.plush?.074:.047
    vial.rotation.set(-c.pitch+.116*press,-s*.438,-c.roll+.111*s)
    reveal(vial,beat(t,.165,.264,.699,.8))
    top.position.y=.206-.025*press
    mist.forEach((bead,i)=>{
      const spread=i*2.4
      const start=.448+.009*i,u=phase(t,start,start+.066)
      bead.position.set(.181*u*Math.cos(spread),.139*u*Math.sin(spread)-.081*u*u,.084+.46*u)
      bead.rotation.set(.334*Math.sin(spread),.38*Math.cos(spread),0)
      reveal(bead,beat(u,0,.21,.62,1))
    })
  }
}

function slate(root:Group):Animate {
  const frame=new Group()
  root.add(frame)
  // Both rails pivot about their left end in local space. Mirroring this
  // single assembly puts the hinge into the spare hand for either seed.
  const black='#1a1720', white='#f8f7ee'
  const stripe=new Shape()
  stripe.moveTo(-.04,-.032)
  stripe.lineTo(.009,-.032)
  stripe.lineTo(.04,.032)
  stripe.lineTo(-.009,.032)
  stripe.closePath()
  const inlay=new ExtrudeGeometry(stripe,{depth:.051,bevelEnabled:false})
  function rail(m:Clay,side:number) {
    m.block(black,[.196,.033*side,0],[.532,.065,.048],.006)
    for(let i=0;i<5;i++)m.stamp(inlay,white,[.017+i*.098,.033*side,-.0255*side],undefined,[0,side<0?Math.PI:0,0])
  }
  make(frame,m=>{
    rail(m,-1)
    m.block('#362f32',[.196,-.161,0],[.514,.201,.042],.006)
    for(const s of sides) {
      const z=.022*s
      m.block(black,[.196,-.161,z],[.49,.183,.006],.003)
      for(let i=0;i<2;i++){
        m.block(white,[.196,-.123-i*.069,z*1.21],[.476,.008,.004],.001)
        m.block(white,[.118+i*.157,-.158,z*1.21],[.008,.071,.004],.001)
        m.block(white,[.015+i*.199,-.223,z*1.21],[.084+i*.21,.009,.003],.001)
      }
      for(let i=0;i<3;i++){
        m.block(silk,[.028+.153*i,-.157,z*1.23],[.016,.043,.006],.002,[0,0,-.283])
      }
      m.block('#555259',[-.03,-.028,z*1.53],[.067,.135,.012],.006)
      m.drum(gold,[-.03,-.066,z*1.91],.012,.012,.009,face)
    }
    m.drum(bronze,[0,0,0],.037,.037,.091,face)
    m.drum(straw,[0,0,0],.022,.022,.096,face)
  },'matte')
  const arm=make(frame,m=>rail(m,1),'matte')
  inlay.dispose()
  const base=new Vector3()
  return c=>{
    const {t,s}=c
    const power=beat(t,.159,.246,.551,.627)
    base.copy(c.palm(opposite(s)))
    const lead=c.palm(s)
    frame.position.copy(base)
    frame.position.y+=.055
    frame.position.z+=c.plush?.09:.061
    frame.rotation.x=-.123
    reveal(frame,power)
    frame.scale.x=s*power
    // Clamp to the lower rail when the lead fist hits. The opening angle
    // follows both hands instead of a second animation clock.
    arm.rotation.z=Math.atan2(Math.max(0,lead.y-base.y-.086),Math.max(.336,s*(lead.x-base.x)))
  }
}

function tooth(root:Group):Animate {
  const molar=make(root,m=>{
    for(const s of sides) {
      m.lathe('#ffeabf',[[.001,-.086],[.013,-.078],[.019,-.041],[.033,.017],[.038,.038]],
        [.041*s,0,0],[0,0,.073*s],12)
      for(const j of sides)m.ball('#fffbee',[s*.036,.085,j*.021],[.044,.046,.043],[0,0,-.144*s])
    }
    m.block('#fffbf3',[0,.056,0],[.154,.105,.122],.042)
  })
  return c=>{
    const {s,t}=c
    c.grip(molar,s)
    reveal(molar,beat(t,.492,.551,.803,.88))
    molar.position.y+=(c.plush?.163:c.human?.128:.139)*molar.scale.y
    molar.position.z+=.021
    molar.rotation.set(-.117,-1.03,-s*.223,'YXZ')
  }
}

function budget(root:Group):Animate {
  const coin=make(root,mint,'metal')
  return c=>{
    const {s,t}=c
    c.grip(coin,s)
    reveal(coin,beat(t,.318,.407,.619,.724))
    coin.position.y+=(c.plush?.137:.109)*coin.scale.y
    coin.position.z+=.01
    coin.rotation.set(-.311,-1.24+.422*s*wave(phase(t,.329,.637)),s*.301)
  }
}
