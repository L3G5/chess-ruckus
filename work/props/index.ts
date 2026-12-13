import { ExtrudeGeometry, Group, Mesh, Shape, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import { halfPi, tau, type Point } from '../../src/art/sculpt'
import type { SetStyle } from '../../src/game/options'
import { moveName, type MoveSpec, type Pose } from '../choreography/index'
import { accent, arc, beat, gestureTime, mirror, opposite, phase, ramp, wave } from '../choreography/motion'
import {
  across, bronze, face, flat, gold, ink, leaf, make, PropFrame, reveal, ruby, sides, silk, straw,
  type Animate, type Builder, type Props,
} from './frame'
import {lastOrdersProps} from '../ru-last-orders/props'
import {allAboardProps} from '../ru-handhold/props'
import {promotionGesture} from '../choreography/timing'
import {gagOrderProps} from '../ru-short-speech/props'
import {blessingProps} from '../ru-blessing/props'
import {gossipProps} from '../ru-ear-trumpet/props'
import {houseCallProps} from '../ru-wall-doctor/props'
import {duellingProps} from '../ru-duelling/props'
import {boundaryProps} from '../ru-level/props'
import {steeringProps} from '../ru-instructor/props'
import {micTurnProps} from '../ru-mic-turn/props'
import {straightLineProps} from '../ru-folding-rule/props'
import {tuningProps} from '../ru-tuning-fork/props'
import {royalBoxProps} from '../ru-royal-box/props'
import {preserveProps} from '../ru-pickles/props'
import {blindProps} from '../ru-blind/props'
import {autographProps} from '../ru-autograph/props'
import { interludeProps } from '../ru-props'
import {timecardProps} from '../ru-timecard/props'
import { encores, microphone } from './captures'
import { tutu, liftDoors } from '../ru-pawn-rush/props'
import { unionRep, heavyweight } from '../ru-pawn-weight/props'
import { freightLift, brickByBrick } from '../ru-rook-lift/props'
import { roadRoller, application } from '../ru-rook-bureau/props'
import { balalaika, danceScarf } from '../ru-queen-strings/props'
import { masks, popcorn } from '../ru-queen-theatre/props'
import { orders, compass } from '../ru-king-orders/props'
import { feltBoot, royalUmbrella } from '../ru-king-weather/props'
import { earTrumpet, halo } from '../ru-bishop-ring/props'
import { mittens, monument } from '../ru-bishop-modesty/props'
import { partyBlower, weathercock } from '../ru-knight-hiccup/props'
import { skiPair, paradeDrum } from '../ru-knight-parade/props'
import { eyewear, manager, swagger } from './pawns'

function toast(root:Group):Animate {
  const cup = make(root,m=>{
    m.lathe(gold,[[0,-.096],[.071,-.096],[.074,-.089],[.069,-.082],[.035,-.079],
      [.022,-.066],[.015,-.042],[.016,.063],[.021,.076],[.054,.09],[.08,.114],
      [.101,.152],[.106,.185],[.104,.196],[.098,.197],[.091,.166],[.073,.124],[0,.1]])
    m.ring(straw,[0,.196,0],.104,.009)
    m.ring(bronze,[0,.147,0],.098,.009)
    m.ring(straw,[0,.137,0],.094,.005)
    m.ring(straw,[0,-.087,0],.07,.005)
    m.ball(gold,[0,.072,0],[.037,.026,.037])
    for(let i=0;i<10;i++){
      const a=tau*i/10
      m.ball(i%2?ruby:leaf,[.102*Math.sin(a),.163,.102*Math.cos(a)],.012)
    }
  },'metal')
  make(cup,m=>{
    m.drum('#97133e',[0,.178,0],.097,.09,.012)
    m.ring('#f05368',[0,.184,0],.091,.004)
    m.ball('#ffb99d',[-.053,.185,.01],[.008,.001,.036],[0,-.145,0])
  })
  const beads=Array.from({length:3},()=>make(cup,m=>m.ball(ruby,[0,0,0],[.022,.032,.022])))
  return c=>{
    const {t,s}=c
    const capture = c.root.name==='Double toast'
    c.grip(cup,capture?s:1)
    if(capture){
      reveal(cup,beat(t,.085,.262,.555,.691))
      cup.rotation.set(.1+.06*(accent(t,.427,.468,.491)+accent(t,.498,.525,.556)),0,0)
    }else{
      reveal(cup,beat(t,.052,.176,.749,.909))
      cup.rotation.set(-.18,0,-c.roll-.14+.15*wave(c.u)-.73*accent(t,.509,.66,.85))
    }
    beads.forEach((drop,i)=>{
      const u=phase(t,.592+i*.035,.847+i*.024)
      reveal(drop,capture?0:beat(u,0,.14,.68,1)*(1-i*.16))
      drop.position.set(.09+.29*u,.18+.161*arc(u)-.182*u,.055*(i-1))
      drop.rotation.z=-.63+2.17*u
    })
  }
}

function bottle(root:Group):Animate {
  const glass = make(root,m=>{
    m.lathe('#086b48',[[0,-.098],[.071,-.098],[.079,-.091],[.082,-.078],[.081,.089],
      [.077,.124],[.067,.149],[.054,.162],[.038,.189],[.032,.208],[.029,.31],
      [.034,.32],[.026,.32],[.024,.291],[0,.235]])
    m.ring('#003b38',[0,-.082,0],.077,.006)
    m.ring('#11895d',[0,.306,0],.031,.008)
    m.drum('#002821',[0,.298,0],.025,.023,.005)
    m.lathe(silk,[[.082,.008],[.083,.018],[.083,.096],[.081,.103]])
    m.ring(gold,[0,.098,0],.082,.004)
    m.ring(bronze,[0,.017,0],.082,.004)
    m.ball(ruby,[0,.058,.082],[.033,.034,.004])
    m.ring(gold,[0,.058,.087],.024,.004,flat)
    m.lathe(gold,[[.06,.163],[.042,.19],[.033,.215],[.03,.285],[.029,.293]])
    m.ring(ruby,[0,.225,0],.033,.007)
    m.ball('#74c5a2',[-.05,.124,.057],[.006,.025,.004],[-.16,0,-.2])
  })
  const cork=make(root,m=>{
    m.lathe('#d79556',[[0,-.052],[.029,-.052],[.034,-.044],[.033,.008],
      [.046,.018],[.048,.044],[.039,.052],[0,.052]],undefined,undefined,14)
    m.ring('#945431',[0,.025,0],.046,.003)
    m.drum('#f6bc79',[0,.052,0],.036,.036,.003)
  },'matte')
  const foam=Array.from({length:7},(_,i)=>make(glass,m=>{
    m.ball(i%2?straw:silk,[0,0,0],.014+i%3*.006)
  }))
  const tip=new Vector3()
  return c=>{
    const {t}=c
    const chase=c.root.name==='Chasing the cork'
    const full=beat(t,.05,.19,.744,.903)
    reveal(glass,full)
    c.grip(glass,1)
    // During the barrel roll the knight turns, the bottle stays upright.
    // Tip the neck just past the nose on the inside of the turn.
    glass.rotation.set(chase?.06:-c.pitch,0,chase?.1+.23*accent(t,.162,.244,.338): -c.roll+.089*wave(c.u,2))
    if(!chase) {
      glass.position.z+=.027*beat(t,.191,.265,.662,.736)
      glass.rotateX((c.plush?.84:c.human?.226:.53)*Math.max(0,-Math.sin(c.roll))**2)
    }
    tip.set(0,.351*full,0).applyQuaternion(glass.quaternion).add(glass.position)
    const u=chase?phase(t,.243,.538):0
    const miss=chase?phase(t,.538,.796):0
    cork.position.copy(tip).lerp(c.palm(-1,.069,.121),u)
    cork.position.y+=.442*arc(u)+.188*arc(miss)-miss*.246
    cork.position.x-=miss*.413
    cork.position.z+=.118*arc(u)
    cork.rotation.z=glass.rotation.z+u*tau+miss*4.51
    reveal(cork,full*(1-ramp(miss,.546,1)))
    foam.forEach((bubble,i)=>{
      const a=i*tau/7, v=phase(t,.242+i*.009,.393+i*.021)
      bubble.position.set(v*.173*Math.cos(a),.32+.28*arc(v)+.06*v,v*.13*Math.sin(a))
      reveal(bubble,chase?beat(v,0,.15,.37,1):0)
    })
  }
}

function grievance(root:Group):Animate {
  const packet=make(root,m=>{
    m.block('#b9834f',[0,0,0],[.352,.24,.028],.009)
    m.block(silk,[0,.004,.009],[.346,.234,.023],.006)
    for(const s of sides){
      m.tube('#b59469',[[s*.163,-.105,.021],[s*.092,-.041,.021],[0,.023,.021]],.004)
      m.tube('#835a43',[[s*.167,.113,.022],[s*.081,.04,.022],[0,-.013,.022]],.006)
    }
    m.drum(ruby,[0,-.021,.033],.051,.049,.024,face,14)
    m.ring('#ed4149',[0,-.021,.047],.039,.005,flat)
    m.block(gold,[0,-.021,.049],[.032,.032,.006],.002,[0,0,.785])
  },'matte')
  return c=>{
    const {s,t,u}=c
    const swing=wave(u)
    reveal(packet,beat(t,.046,.163,.718,.894))
    packet.rotation.set(-.32-.15*swing,-s*.13,-s*(.18+.29*swing))
    packet.position.set(.09*s,.122,0).applyQuaternion(packet.quaternion).multiplyScalar(packet.scale.x)
      .add(c.palm(s,c.plush?.084:.048,.04))
  }
}

function lunch(root:Group):Animate {
  const bread='#d8802e'
  const stack=make(root,m=>{
    m.lathe(bread,[[0,-.036],[.113,-.037],[.13,-.027],[.141,-.002],[.139,.012],[0,.013]])
    m.drum('#ffe59b',[0,.013,0],.14,.137,.012)
    for(let i=0;i<14;i++){
      const a=i*tau/14
      m.ball(i%2?'#75a731':'#9dc331',[Math.sin(a)*.123,.024,.123*Math.cos(a)],[.041,.014,.041],[i*.41,0,0])
    }
    m.lathe('#7b3418',[[0,.028],[.135,.029],[.146,.043],[.14,.064],[.119,.07],[0,.07]])
    m.block('#ffbf12',[0,.076,0],[.237,.016,.242],.006,[0,.52,0])
    m.drum('#e13516',[0,.095,0],.132,.133,.028)
  },'matte')
  const lid=make(stack,m=>{
    m.lathe('#e99a42',[[0,0],[.142,0],[.145,.019],[.13,.048],[.106,.066],[.079,.079],[.039,.085],[0,.087]])
    for(let i=0;i<17;i++){
      const a=i*2.4,r=.112*Math.sqrt(i/17)
      m.ball(silk,[Math.cos(a)*r,.088-1.95*r*r,r*Math.sin(a)],[.005,.004,.012],[0,a*2,0])
    }
  },'matte')
  return c=>{
    const {s,t}=c
    reveal(stack,beat(t,.062,.18,.856,.968))
    stack.position.copy(c.palm(s))
    stack.position.x+=s*.026
    stack.position.y+=(c.human?.086:.112)*stack.scale.x
    stack.position.z+=.042
    stack.rotation.z=-s*(.066*wave(c.u,4)+.253*accent(t,.65,.783,.937))
    // The bun lands one beat after the rest of the order.
    const toss=arc(t,.591,.844)+.24*arc(t,.844,.937)
    lid.position.set(.11*s*toss,.11+.252*toss,.072*toss)
    lid.rotation.z=-s*.49*toss
  }
}

function collection(root:Group):Animate {
  const dish=make(root,m=>{
    m.lathe(bronze,[[0,-.048],[.128,-.048],[.17,-.039],[.225,-.014],[.251,.023],
      [.251,.042],[.237,.044],[.215,.012],[.164,-.006],[0,-.007]])
    m.ring(straw,[0,.04,0],.246,.012)
    m.ring(gold,[0,.002,0],.232,.008)
    m.drum('#682132',[0,-.004,0],.18,.174,.01)
    m.ring(gold,[0,.003,0],.17,.004)
  },'metal')
  const coin=make(dish,m=>{
    m.drum('#ffd033',[0,0,0],.074,.074,.024,face)
    for(const s of sides){
      m.ring(straw,[0,0,s*.012],.062,.006,flat)
      m.block(bronze,[0,0,s*.012],[.054,.054,.008],.006,[0,0,.785])
    }
  },'metal')
  return c=>{
    const {s,t}=c, flip=phase(t,.325,.626), escape=phase(t,.626,.897)
    reveal(dish,beat(t,.124,.241,.782,.909))
    dish.position.copy(c.between(.036,.013))
    dish.position.y+=c.human?.084:.112
    dish.position.z+=.036
    dish.rotation.set(.076,0,-s*(.054*wave(c.u,1.6)+.255*accent(t,.584,.702,.862)))
    coin.position.set(s*(.254*flip-.078+.347*escape),
      .027+.062*flip+.312*arc(flip)+.105*arc(escape)-escape*.21,.019+.053*flip)
    coin.rotation.set(-1.33+flip*4.8+escape*6.2,.55*flip,2*escape)
    reveal(coin,1-ramp(escape,.455,.865))
  }
}

function semaphore(root:Group):Animate {
  const flags=sides.map(s=>make(root,m=>{
    m.drum(bronze,[0,.121,0],.011,.014,.39)
    m.ball(gold,[0,.326,0],.024)
    for(const upper of [true,false]){
      const cloth=new Shape()
      cloth.moveTo(0,.127)
      cloth.lineTo(upper?0:s*.242,upper?.312:.127)
      cloth.lineTo(s*.242,.312)
      cloth.closePath()
      const panel=new ExtrudeGeometry(cloth,{depth:.011,bevelEnabled:false})
      m.stamp(panel,upper?'#e92649':'#ffbc32')
      panel.dispose()
    }
    m.tube(silk,[[0,.309,.006],[s*.092,.31,.006],[s*.242,.31,.006]],.005)
  },'matte'))
  return c=>{
    const {t,u}=c
    sides.forEach((s,i)=>{
      const flag=flags[i]
      reveal(flag,beat(t,.065,.206,.729,.906))
      c.grip(flag,s)
      flag.position.z+=(c.plush?.052:.018)*flag.scale.x
      const hoist=wave(u,1.5)*s*c.s
      flag.rotation.set(-.33+.13*hoist,s*.42*wave(u,2.6),s*(.59*hoist-.184))
    })
  }
}

function halt(root:Group):Animate {
  const sign=make(root,m=>{
    const angle:Point=[halfPi,0,Math.PI/8]
    m.drum(bronze,[0,-.275,0],.021,.024,.214)
    m.ring(gold,[0,-.202,0],.022,.007)
    m.drum('#56243a',[0,0,0],.194,.194,.026,angle,8)
    m.drum('#fff8e7',[0,0,.011],.189,.189,.014,angle,8)
    m.drum('#df192b',[0,0,.018],.17,.17,.011,angle,8)
    m.block('#fff8e7',[0,0,.026],[.229,.056,.012],.004)
  },'matte')
  return c=>{
    const {s,t}=c
    const stop=accent(t,.182,.262,.374)
    reveal(sign,beat(t,.074,.224,.69,.848)*(1+.155*stop))
    sign.rotation.set(-.345-.148*stop,s*(.251+1.253*(1-ramp(t,.102,.262))),-s*(.296+.111*accent(t,.674,.79,.891)))
    sign.position.set(0,.292*sign.scale.x,0).applyQuaternion(sign.quaternion).add(c.palm(s,.046,.021))
  }
}

function level(root:Group):Animate {
  const rule=make(root,m=>{
    m.block('#eb9420',[0,0,0],[.892,.144,.075],.012)
    m.block('#ffcf39',[0,.018,.008],[.894,.124,.071],.009)
    for(const s of sides){
      m.block(ink,[s*.43,0,0],[.076,.164,.092],.012)
      m.drum(ink,[s*.301,.004,.045],.047,.047,.014,face)
      m.drum('#97c825',[s*.301,.004,.056],.035,.035,.011,face)
      m.block(silk,[s*.302,.012,.064],[.014,.029,.006],.004)
      for(let i=0;i<6;i++)m.block(ink,[s*(.219+i*.031),-.061,.041],[.006,i%2?.013:.024,.005],.002)
    }
    m.block(ink,[0,0,.043],[.448,.118,.027],.012)
    m.block('#bbd924',[0,.003,.057],[.397,.083,.027],.013)
    for(const s of sides)m.block('#1d4733',[s*.056,0,.074],[.009,.089,.005],.001)
    m.block('#e9ff90',[0,.03,.072],[.369,.011,.005],.001)
  })
  const bubble=make(rule,m=>{
    m.ball('#559535',[0,0,0],[.052,.038,.015])
    m.ball('#ffffd8',[0,.003,.009],[.046,.033,.015])
  })
  return c=>{
    const {t,u,s}=c
    reveal(rule,beat(t,.077,.216,.715,.877))
    rule.position.copy(c.between(0,0))
    rule.position.z+=c.human?.093:.116
    rule.rotation.set(-.356,0,s*.136*wave(u,1.5))
    bubble.position.set(.141*wave(u,1.5,-.196)*s,0,.08)
  }
}

function roses(root:Group,s:number) {
  return make(root,m=>{
    for(const i of [-1,0,1]){
      const x=i*.081, y=i===0?.289:.214, z=.038*Math.abs(i)
      m.tube('#366823',[[x*.45,-.126,0],[0,0,0],[x,y,z]],.012)
      if(i)m.ball(leaf,[x*1.31,.121,.015],[.026,.072,.015],[0,0,-i*.89])
      const dark=i===s?'#cd6d22':'#a61236', red=i===s?'#ffbf60':'#ea2446'
      m.ball(dark,[x,y,z],[.067,.07,.064])
      for(let j=0;j<8;j++){
        const a=j*2.4,r=.056-j*.006
        m.ball(j<5?red:'#ff9278',[x+r*Math.cos(a),y+r*Math.sin(a),z+.021+j*.006],
          [.035,.023,.017],[.67,0,a+halfPi])
      }
    }
    for(const i of sides){
      m.ball(gold,[.039*i,.074,.027],[.031,.049,.019],[0,0,-i*.93])
      m.tube(gold,[[0,.063,.036],[i*.057,-.017,.04],[i*.073,-.111,.028]],.009)
    }
    m.ball(ruby,[0,.066,.037],.027)
  },'matte')
}

function flowers(root:Group):Animate {
  const bouquets=sides.map(s=>roses(root,s))
  const petal=make(root,m=>m.ball('#f22e52',[0,0,0],[.031,.041,.011]))
  return c=>{
    const {t,s}=c
    const bow=accent(t,.558,.787,.99)
    sides.forEach((side,i)=>{
      const bunch=bouquets[i]
      c.grip(bunch,side)
      reveal(bunch,beat(t,.059,.207,.796,.935))
      bunch.rotation.set(-.2+.29*bow,-side*.32,-side*(.176+.174*wave(c.u,2)+.461*bow))
    })
    const bunch=bouquets[s===1?1:0],fall=phase(t,.541,.918)
    petal.position.set(.074*s,.226,.066).applyQuaternion(bunch.quaternion).add(bunch.position)
    petal.position.addScaledVector(petal.up,-.44*fall*fall)
    petal.position.x+=s*.066*wave(fall)
    petal.position.z+=.126*fall
    petal.rotation.set(fall*6.6,fall*3.19,fall*4.59)
    reveal(petal,beat(fall,0,.082,.716,1))
  }
}

function present(c:PropFrame,bunch:Group|Mesh) {
  const {t,s}=c
  const extend=beat(t,.248,.422,.521,.647), keep=beat(t,.546,.676,.773,.924)
  c.grip(bunch,s)
  reveal(bunch,1.29*beat(t,.052,.172,.751,.886))
  bunch.rotation.set(.162+.15*extend-.264*keep,-.4*s,s*(-.31+.419*extend+.456*keep))
}

function bouquet(root:Group):Animate {
  const bunch=roses(root,1)
  return c=>present(c,bunch)
}

function fallingPetal(root:Group) {
  const anchor=new Group(), toward=new Vector3()
  const petal=make(root,m=>{
    m.ball('#fa2145',[0,0,0],[.074,.094,.018])
    m.ball('#ff816a',[.022,.021,.009],[.041,.065,.015],[0,0,-.331])
  },'matte')
  return (queen:PropFrame,pawn:PropFrame)=>{
    const u=phase(queen.t,.468,.738)
    reveal(petal,beat(u,0,.091,.79,1))
    if(!petal.visible)return
    // Find the bloom in board space on every seek. The petal follows the
    // swooning pawn while the queen lifts the bouquet out of reach.
    present(queen,anchor)
    anchor.updateMatrix()
    petal.position.set(0,.296,.055).applyMatrix4(anchor.matrix).applyMatrix4(queen.root.matrix)
    const drift=ramp(u,0,.651)
    toward.subVectors(queen.foot,pawn.foot).setY(0).normalize()
    petal.position.lerp(pawn.head,drift)
    petal.position.addScaledVector(toward,drift*(.178+.058*wave(u)))
    petal.position.y+=.206*arc(u)-.083*u
    petal.position.x+=toward.z*.119*wave(u)
    petal.position.z-=toward.x*.119*wave(u)
    petal.rotation.set(3.16*u,.823+5.14*u,4.5*u)
  }
}

function fan(root:Group):Animate {
  const hub=make(root,m=>{
    m.drum(bronze,[0,0,-.031],.04,.04,.12,face)
    m.drum(straw,[0,0,.038],.028,.028,.018,face)
    m.ball(ruby,[0,0,.051],.015)
    m.tube(gold,[[0,0,0],[.015,-.045,0],[0,-.11,.016]],.006)
    m.drum('#b71543',[0,-.143,.016],.012,.032,.066)
  })
  const wing=new Shape()
  wing.moveTo(-.014,.10)
  wing.lineTo(-.043,.287)
  wing.quadraticCurveTo(0,.335,.043,.287)
  wing.lineTo(.014,.10)
  wing.closePath()
  const cloth=new ExtrudeGeometry(wing,{depth:.002,bevelEnabled:false,curveSegments:8})
  const leaves=Array.from({length:11},(_,i)=>{
    const blade=make(hub,m=>{
      m.stamp(cloth,i%2?'#0e807f':'#13505a')
      m.tube(bronze,[[0,0,0],[-.014,.102,0],[-.04,.286,0]],.005)
      m.tube(gold,[[-.041,.286,.002],[0,.31,.002],[.041,.286,.002]],.005)
      m.block(straw,[0,.256,.004],[.024,.024,.003],.001,[0,0,.785])
      m.ball('#b32547',[0,.204,.004],[.017,.034,.004])
      m.ball('#ffb662',[0,.214,.008],[.009,.017,.002])
      m.tube(gold,[[-.018,.132,.003],[0,.135,.003],[.018,.132,.003]],.003)
    })
    blade.position.z=(i-5)*.004
    return blade
  })
  cloth.dispose()
  return c=>{
    const {t,u,s}=c
    const open=beat(t,.173,.296,.508,.674)
    c.grip(hub,s)
    hub.position.y-=.038
    hub.position.z+=c.human?.135:.174
    hub.rotation.set(-.255+.176*wave(u,2.58),s*(.082+.241*wave(u,2.58)),s*(-.14+.231*wave(u,2.58)))
    reveal(hub,beat(t,.082,.188,.584,.717))
    leaves.forEach((blade,i)=>blade.rotation.z=(i-5)*(.008+.231*open))
  }
}

function decree(root:Group):Animate {
  const scroll=make(root,m=>{
    m.drum('#d6a867',[0,0,0],.034,.034,.35,across)
    m.drum(silk,[0,0,0],.035,.035,.321,across)
    for(const s of sides)m.ball(gold,[s*.188,0,0],.028)
  },'matte')
  const sheet=make(scroll,m=>{
    m.block('#ffe4a6',[0,-.18,0],[.311,.361,.014],.004)
    m.block('#ffefce',[0,-.18,.006],[.275,.334,.011],.004)
    for(const s of sides){
      m.block(bronze,[s*.133,-.18,.013],[.007,.337,.003],.001)
      m.block(bronze,[0,-.18+.144*s,.013],[.267,.006,.003],.001)
      m.block('#af1d33',[s*.024,-.247,.018],[.039,.131,.013],.004,[0,0,s*.192])
    }
    m.drum(ruby,[0,-.179,.023],.084,.082,.026,face,18)
    m.ring(gold,[0,-.179,.039],.069,.005,flat)
    m.tube(straw,[[-.043,-.161,.041],[-.028,-.192,.041],[0,-.15,.041],[.028,-.192,.041],[.043,-.161,.041]],.009)
    m.block(straw,[0,-.202,.041],[.076,.012,.009],.002)
  },'matte')
  const roller=make(scroll,m=>{
    m.drum('#cca069',[0,0,0],.036,.036,.341,across)
    m.drum(silk,[0,0,0],.037,.037,.319,across)
    for(const s of sides)m.ball(bronze,[s*.184,0,0],.025)
  },'matte')
  return c=>{
    const {s,t}=c
    c.grip(scroll,s)
    reveal(scroll,beat(t,.043,.156,.477,.604))
    const read=beat(t,.153,.305,.412,.547)+.14*arc(t,.29,.391)
    scroll.position.x+=s*.065*scroll.scale.x
    scroll.position.z+=(c.plush?.061:.041)*scroll.scale.x
    scroll.rotation.set(-.367,-s*.18,-s*(.24-.157*read+.233*accent(t,.415,.519,.589)))
    sheet.scale.y=.12+.88*read
    roller.position.y=-.36*sheet.scale.y
    roller.rotation.x=-7*read
  }
}

function disguise(root:Group):Animate {
  const support=eyewear(root)
  const glasses=make(support.mount,m=>{
    for(const s of sides){
      const x=.091*s
      m.drum(ink,[x,0,0],.078,.08,.022,face)
      m.ring(gold,[x,0,.009],.076,.008,flat)
      m.drum('#15182c',[x,0,.013],.069,.071,.007,face)
      for(let i=0;i<2;i++)m.block(i?'#b2daed':'#93abc4',
        [x-.038+i*.025,.016+i*.018,.018],[i?.008:.017,.074,.003],.001,[0,0,-.541])
      m.tube(gold,[[s*.157,.018,0],[s*.174,.019,-.031],[s*.171,.019,-.151],[s*.165,-.018,-.186]],.009)
    }
    m.tube(gold,[[-.019,.007,.009],[0,.019,.009],[.019,.007,.009]],.009)
  })
  return (c,actor)=>{
    const {t,s}=c
    support.fit(actor)
    const peek=accent(t,.378,.513,.721)
    reveal(glasses,(c.human?.85:c.plush?1.12:1)*beat(t,.09,.226,.736,.894))
    glasses.position.set(0,.005-.064*peek,(c.human?.214:c.plush?.317:.071)+.021*peek)
    glasses.rotation.set(peek*.11,0,-s*peek*.185)
  }
}

const acts:Record<string,Builder> = {
  'Filing a grievance':grievance, 'Lunch break':lunch,
  'Acting manager':manager, 'Borrowed swagger':swagger,
  'Union rep':unionRep, 'Heavyweight tryouts':heavyweight,
  'Dress rehearsal':tutu, 'Hold the elevator':liftDoors,
  'First to know':earTrumpet, 'Polish the halo':halo,
  'Hear no evil':mittens, 'False modesty':monument,
  'Collection plate':collection, 'Breaking news':semaphore,
  'Freight lift':freightLift, 'Brick by brick':brickByBrick,
  'Stop right there':halt, 'Level check':level,
  'Road roller':roadRoller, 'Approved':application,
  'From the balcony':danceScarf, 'Arpeggio':balalaika,
  'Opening night':masks, 'Full house':popcorn,
  'Curtain call':flowers, 'Behind the fan':fan,
  'Royal salute':orders, 'As planned':compass,
  'Test the floor':feltBoot, 'Personal shield':royalUmbrella,
  'By royal decree':decree, 'Travelling incognito':disguise,
  'Wrong lead':skiPair, 'Parade salute':paradeDrum,
  'Polite hiccup':partyBlower, 'Counting the corners':weathercock,
  'To your health':toast, 'Chasing the cork':bottle, 'Bottle service':bottle,
}

const captures:Record<string,Props>={
  nn:{lead:toast,partner:toast},
  nr:lastOrdersProps,
  np:allAboardProps,
  pb:gagOrderProps,
  nb:blessingProps,
  bb:gossipProps,
  br:houseCallProps,
  qq:duellingProps,
  rr:boundaryProps,
  pn:steeringProps,
  bq:micTurnProps,
  rn:straightLineProps,
  qb:tuningProps,
  rq:royalBoxProps,
  kb:preserveProps,
  kr:blindProps,
  kq:autographProps,
  bp:{lead:microphone},
  rp:timecardProps,
  qp:{lead:bouquet,shared:fallingPetal},
}

function track(parent:Group,name:string,build?:Builder) {
  const cue=new PropFrame()
  cue.root.name=name
  parent.add(cue.root)
  return {cue,play:build?.(cue.root)}
}

/** Stage.draw visits pieces in board order. Keep each role's anchor for
 * this frame only, then animate any shared geometry after both have posed. */
function assemble(name:string, {lead,partner,shared}:Props) {
  const root=new Group()
  const mover=lead||shared?track(root,name,lead):undefined
  const victim=partner||shared?track(root,name,partner):undefined
  const pair=new Group()
  pair.visible=false
  if(shared)root.add(pair)
  return {root,mover,victim,pair,play:shared?.(pair)}
}

// Put the important detail on the side facing the current player.
const nearProps=new Set(['rp','kq','kr','kb','rq','qb','rn','bq','pn','rr','qq','br','bb','nb','pb','np','nr'])

/** One instance per stage. Sampling by clip time keeps seeking and slow motion deterministic. */
export class StageProps {
  readonly root = new Group()
  private readonly cache = new Map<string,ReturnType<typeof assemble>>()
  private live?:ReturnType<typeof assemble>
  constructor(){ this.root.visible=false }

  update(spec:MoveSpec,t:number,actor:Figure,pose:Pose,style:SetStyle,victim=false,facing?:number) {
    const pair=spec.captured && spec.role+spec.captured
    const quick=spec.special==='promotion'&&(pair==='pb'||pair==='pn')
    if(spec.reduced||spec.special&&!quick||t<=0||t>=1) return this.clear()
    if(quick&&(spec.encore||spec.interlude))spec={...spec,encore:false,interlude:false}
    const name=pair?(spec.interlude?'interlude:'+pair:spec.encore?'encore:'+pair:pair==='nn'?'Double toast':'capture:'+pair):moveName(spec)
    let act=this.cache.get(name)
    if(!act){
      const build=pair?(spec.interlude?interludeProps:spec.encore?encores:captures)[pair]:acts[name]&&{lead:acts[name]}
      if(!build) return this.clear()
      act=assemble(name,build)
      this.cache.set(name,act)
      this.root.add(act.root)
    }
    if(this.live!==act) {
      this.clear()
      this.live=act
    }
    const slot=victim?act.victim:act.mover
    if(!slot) return
    // A retired partner has a singular torso matrix. Never invert it, or
    // leave a shared prop on stage after its second anchor disappears.
    if(pose.scale<=.002){
      act.pair.visible=slot.cue.root.visible=false
      return
    }
    this.root.visible=act.root.visible=true
    const useNear=pair==='pp'?(spec.encore||spec.interlude):pair&&nearProps.has(pair)&&!spec.encore&&!spec.interlude
    const near=useNear?spec.cameraSide:undefined
    const side=near??spec.propSide??mirror(spec.seed)
    const clock=quick?promotionGesture(t):pair?t:gestureTime(spec.seed,t)
    slot.cue.set(actor,pose,style,clock,victim?opposite(side):side,facing)
    slot.play?.(slot.cue,actor)
    if(act.play && act.mover?.cue.root.visible && act.victim?.cue.root.visible) {
      act.pair.visible=true
      act.play(act.mover.cue,act.victim.cue)
    }
  }

  clear() {
    if(this.live) {
      const {root,mover,victim,pair}=this.live
      root.visible=pair.visible=false
      if(mover) mover.cue.root.visible=false
      if(victim) victim.cue.root.visible=false
    }
    this.root.visible=false
  }

  dispose() {
    this.clear()
    this.root.removeFromParent()
    this.root.traverse(obj=>{ if(obj instanceof Mesh) obj.geometry.dispose() })
    this.root.clear()
    this.cache.clear()
    this.live=undefined
  }
}
