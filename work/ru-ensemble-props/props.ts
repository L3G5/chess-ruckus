import { type Group } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, clamp, mirror, phase, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import type { Routine } from './marks'

const crimson='#de203f', cream='#fff5d4', blue='#106aac', ink='#171637'
const snow='#fffcf4', yellow='#ffbf11', ice='#75eaff'

/** The passenger still has his return ticket. His luggage made the train. */
export function train(root:Group):Routine {
  const casework=make(root,m=>{
    m.block('#843416',[0,0,0],[.314,.207,.137],.028)
    m.block('#bf501e',[0,.045,.005],[.321,.108,.146],.024)
    m.tube(ink,[[-.061,.093,0],[-.048,.137,0],[.048,.137,0],[.061,.093,0]],.013,6,12,false)
    for(const s of sides) {
      m.block('#522232',[s*.093,0,.002],[.038,.211,.15],.009)
      m.block(gold,[s*.093,.018,.08],[.043,.043,.012],.005)
      m.block('#512827',[s*.093,.018,.086],[.024,.016,.005],.002)
      m.ball(gold,[s*.135,-.08,.048],[.025,.026,.022])
      m.drum(ink,[s*.114,-.122,.012],.032,.032,.074,face,12)
      m.drum(gold,[s*.114,-.122,.053],.014,.014,.009,face,10)
    }
    m.block('#fff0b0',[0,-.026,.079],[.097,.085,.008],.005,[0,0,-.2])
    m.drum(blue,[0,-.026,.084],.034,.034,.008,face,11)
    m.ball(ice,[-.009,-.016,.088],.011)
  })
  // A shallow case can roll outside the plinth on a packed rank.
  casework.geometry.scale(.93,.874,.552)
  casework.name='Overnight case'
  const waveGoodbye=make(casework,m=>{
    m.tube('#4b2141',[[0,0,0],[0,.065,0]],.023,7,3)
    m.drum(blue,[0,.064,0],.048,.041,.042,undefined,12)
    m.drum(gold,[0,.083,0],.049,.048,.009,undefined,12)
    m.ball(snow,[0,.112,0],[.059,.065,.035])
    m.ball(snow,[-.061,.123,.008],[.021,.043,.02],[0,0,.78])
    for(let i=-1;i<2;i++)m.ball(snow,[i*.041,.172-.015*Math.abs(i),0],[.021,.047,.022],[0,0,-.31*i])
  })
  waveGoodbye.name='Farewell'
  const ticket=make(root,m=>{
    m.block(crimson,[0,0,0],[.307,.158,.012],.006)
    m.block(cream,[-.03,0,0],[.214,.135,.016],.005)
    for(const s of sides) {
      for(let i=-2;i<=2;i++)m.block(snow,[.079,i*.028,s*.008],[.007,.016,.008],.003)
      // The silhouette of a locomotive on both faces.
      m.block(ink,[-.032,.006,s*.01],[.137,.043,.008],.004)
      m.block(ink,[-.069,.026,s*.01],[.06,.046,.008],.004)
      m.block(ink,[.02,.035,s*.01],[.018,.038,.008],.004)
      m.block(cream,[-.066,.034,s*.015],[.029,.017,.006],.002)
      for(let i=-1;i<2;i++)m.drum(ink,[-.032+i*.047,-.033,s*.01],.019,.019,.008,face,10)
    }
  },'matte')
  ticket.name='Return ticket'
  return (a,b,t,mate)=>{
    const bob=wave(t-.44,mate?6:4)*beat(t,.43,.535,.823,.963)
    const lift=arc(t,.364,.535)
    // The bishop reaches across the aisle. Pass him on the other side,
    // and take a shallower turn under the queen's and rook's elbows.
    const s=a.role==='b'?-a.side:a.side
    const show=beat(t,.19,.376,.739,.966)
    const dash=ramp(t,.19,.44),ride=ramp(t,.44,.739),leave=ramp(t,mate?.81:.745,.966)
    const shallow=a.role==='q'||a.role==='r'
    const turn=(shallow?.34+.165*dash:.42+.36*dash)+.13*ride+.343*leave
    const reach=.416+.06*(1-show)
    // Clear the doors at the latch, then bounce over each rail joint.
    const hop=arc(t,.336,.44)
    const joint=arc(t,.69,.739)+.7*arc(t,.739,.778)+(mate?.45*arc(t,.778,.82):0)
    reveal(casework,show)
    casework.position.set(a.foot.x+s*reach*Math.sin(turn),
      a.foot.y+.14*show+.015*hop+.021*joint,a.foot.z+reach*Math.cos(turn))
    casework.rotation.set(-.293,s*turn,s*(.083*hop-.066*joint),'YXZ')
    // Show the palm to the audience on the latch and the first wheel knock.
    reveal(waveGoodbye,beat(t,.361,.459,.839,.928))
    waveGoodbye.position.set(.063*s,.08,.029)
    waveGoodbye.rotation.set(.35,-s*.4,-s*.30*wave(t-.44,4,.25),'XZY')
    waveGoodbye.scale.x*=s
    reveal(ticket,beat(t,.036,.177,mate?.77:.749,.879))
    ticket.position.copy(b.trail)
    ticket.position.y-=.037+.018*ramp(t,.239,.395)
    ticket.position.z+=.081
    b.limit(ticket.position,.369)
    const direction=Math.atan2(ticket.position.x-b.foot.x,ticket.position.z-b.foot.z)
    ticket.rotation.set(-.53+.26*lift,.74*direction,b.side*(.22-.69*accent(t,.349,.44,.572)+.285*bob),'YXZ')
  }
}

/** A yellow duck bobs in the good bath. The first icy drop on the
 * neighbor's crown collapses into a comically oversized cap of suds. */
export function water(root:Group):Routine {
  const duck=make(root,m=>{
    m.ball('#13a8cc',[0,-.059,0],[.166,.049,.143])
    m.ring(ice,[0,-.052,0],.142,.018,undefined,18)
    m.ball(yellow,[0,0,0],[.128,.096,.114])
    m.ball(yellow,[0,.121,.052],[.094,.091,.089])
    m.ball(yellow,[0,.056,-.095],[.064,.063,.042],[.49,0,0])
    m.ball('#f85a0e',[0,.092,.133],[.067,.028,.061])
    m.ball('#ff7314',[0,.112,.135],[.063,.02,.059])
    for(const s of sides){
      m.ball(ink,[s*.053,.144,.123],.018)
      m.ball(snow,[s*.052,.151,.136],.006)
      m.ball('#ffe141',[s*.094,.01,-.009],[.036,.06,.088],[-.34,0,0])
    }
  })
  duck.name='Rubber duck'
  const drop=make(root,m=>{
    m.lathe('#00a4fb',[[0,-.116],[.061,-.103],[.103,-.056],[.112,.002],
      [.097,.056],[.059,.114],[.026,.161],[0,.218]],undefined,undefined,18)
    m.ball(ice,[0,-.07,.016],[.083,.042,.084])
    m.ball(snow,[-.046,.026,.085],[.019,.046,.015],[0,0,-.29])
  })
  drop.name='Cold tap'
  const suds=make(root,m=>{
    m.ball('#179edf',[0,0,0],[.206,.071,.203])
    for(let i=0;i<9;i++){
      const u=tau*i/9,r=.056+.028*((i*3)%4)/3
      const x=.155*Math.sin(u),z=.155*Math.cos(u),y=.026+.046*Math.cos(3*u)
      m.ball(i%3?'#d4f9ff':ice,[x,y,z],r)
      m.ball(snow,[x-r*.32,y+r*.58,z+r*.66],r*.26)
    }
    m.ball('#dafaff',[-.062,.123,.013],.092)
    m.ball(snow,[-.039,.182,.058],.038)
    m.ball(ice,[.072,.102,-.03],.068)
  })
  suds.name='Cold lather'
  return (a,b,t,mate,seed)=>{
    const s=mirror(seed,8),dip=wave(t-.37,mate?4.1:2.8),bounce=arc(t,.326,.584)
    reveal(duck,beat(t,.091,.218,mate?.874:.764,.958))
    duck.position.set(a.foot.x+s*.147,a.foot.y+.22+.092*bounce+.028*dip,a.foot.z+.284)
    duck.rotation.set(-.259+.164*dip,-s*(.426+.615*bounce),-.199*dip,'YXZ')
    const fall=phase(t,.106,.37),hit=accent(t,.34,.37,.424)
    reveal(drop,beat(t,.091,.175,.365,.402))
    drop.position.copy(b.crown)
    drop.position.y+=.202+.598*(1-fall*fall)-.145*hit
    drop.scale.y*=1-.83*hit
    drop.scale.x*=1+.457*hit
    reveal(suds,beat(t,.345,.412,mate?.86:.77,.952))
    suds.position.copy(b.crown)
    b.limit(suds.position,.23)
    const slosh=accent(t,.547,.655,.786)
    suds.rotation.set(-.167,.186*dip,.145*dip)
    suds.scale.y*=1+.235*dip-.37*slosh
  }
}

/** The bell usually saves a pupil. Here it opens the register at his mark. */
export function school(root:Group):Routine {
  const bell=make(root,m=>{
    m.lathe('#f8a014',[[0,-.179],[.124,-.179],[.13,-.159],[.101,-.125],[.092,-.07],
      [.084,-.029],[.065,-.008],[.026,.006],[0,.006]],undefined,undefined,20)
    m.drum('#69212b',[0,-.181,0],.115,.111,.006)
    m.ring('#ffed8a',[0,-.167,0],.124,.009)
    m.ring('#ffe681',[0,-.112,0],.099,.006)
    m.drum('#752725',[0,.047,0],.015,.021,.116,undefined,12)
    m.ball(gold,[0,.105,0],[.023,.025,.023])
    for(const s of sides)m.ball(crimson,[s*.047,-.016,.063],[.044,.036,.023],[0,0,s*.39])
    m.ball('#ff3742',[0,-.024,.079],.03)
  })
  bell.name='School bell'
  const tongue=make(bell,m=>{
    m.drum('#712637',[0,-.036,0],.009,.009,.079,undefined,8)
    m.ball('#57283d',[0,-.078,0],.038)
  })
  tongue.position.y=-.13
  tongue.name='Clapper'
  const diary=make(root,m=>{
    m.block('#156954',[0,0,0],[.413,.25,.032],.012)
    for(const s of sides){
      m.block(cream,[s*.098,0,.017],[.188,.231,.034],.012,[0,s*.093,0])
      for(let i=-3;i<=3;i++)m.block('#95c3d5',[s*.095,.028*i,.035],[.168,.005,.004],.001,[0,s*.093,0])
      m.block('#fa8978',[s*.156,0,.029],[.006,.218,.004],.002)
    }
    m.tube('#dc152a',[[.031,.044,.048],[.059,.077,.048],[.124,.066,.048],
      [.125,.028,.048],[.04,-.048,.048],[.101,-.045,.048],[.143,-.064,.048]],.016,7,20)
    for(let i=0;i<4;i++){
      const y=.054-i*.031
      m.tube('#2b569b',[[-.128,y,.039],[-.107,y+.01,.039],[-.095,y-.004,.043],
        [-.076,y+.009,.045],[-.048,y,.046]],.006,5,7,false)
    }
  },'matte')
  diary.name='Class register'
  return (a,b,t,mate)=>{
    const ring=wave(t-.75,mate?8:5.6)*beat(t,.56,.716,.817,.959)
    const grip=a.role==='n'?a.trail:a.lead
    const s=a.role==='n'?-a.side:a.side
    const scale=beat(t,.279,.499,mate?.877:.804,.957)
    reveal(bell,scale)
    bell.position.copy(grip)
    bell.position.x=a.foot.x+s*clamp((grip.x-a.foot.x)*s,.232,.331)
    bell.position.z+=.063
    bell.position.y=Math.max(a.foot.y+.254*scale,grip.y-.038)
    a.limit(bell.position,.308)
    bell.rotation.set(.161,0,-s*(.153+.632*ring))
    tongue.rotation.z=s*.746*ring
    const show=beat(t,.538,.708,mate?.884:.82,.961)
    reveal(diary,show)
    diary.position.copy(b.lead).lerp(b.trail,.5)
    diary.position.y=b.foot.y+.307+.072*arc(t,.561,.75)
    diary.position.x=b.foot.x+clamp(diary.position.x-b.foot.x,-.028,.028)
    diary.position.z=b.foot.z+.346
    diary.rotation.set(-.56-1.093*(1-show),0,.109*b.side*accent(t,.657,.75,.843))
  }
}

/** Both shutters click. Only the second photograph includes the ears. */
export function photo(root:Group):Routine {
  const camera=make(root,m=>{
    m.block('#c6d7e8',[0,0,0],[.346,.216,.138],.025)
    m.block('#19464e',[0,-.016,.003],[.352,.154,.144],.019)
    m.block('#21324e',[0,.103,0],[.124,.072,.098],.012)
    m.block('#c6d7e8',[0,.119,.046],[.104,.035,.023],.008)
    m.drum(crimson,[-.12,.115,0],.027,.027,.027,undefined,12)
    m.drum(ink,[0,-.007,.091],.097,.095,.095,face)
    m.ring(gold,[0,-.007,.136],.088,.01,flat)
    m.drum('#12437a',[0,-.007,.141],.068,.068,.011,face)
    m.ball('#0c1643',[0,-.007,.148],[.059,.059,.02])
    m.ball('#76dfef',[-.022,.016,.163],[.02,.015,.007])
    m.ball(snow,[.027,-.036,.164],.009)
    m.block('#33415a',[.124,.123,0],[.028,.095,.029],.008)
    m.ball('#7b94a2',[.121,.195,0],[.074,.074,.047])
    m.ball('#fffde9',[.121,.195,.008],[.071,.071,.052])
  })
  camera.name='Second exposure'
  const lamp=make(camera,m=>{
    m.ball('#fff77b',[0,0,0],.052)
    for(let i=0;i<8;i++){
      const u=i*tau/8
      m.ball('#fffbc2',[.073*Math.sin(u),.073*Math.cos(u),0],[.013,i%2?.031:.056,.011],[0,0,-u])
    }
  },'matte')
  lamp.name='Flashbulb'
  lamp.position.set(.121,.195,.059)
  const ears=sides.map(s=>{
    const ear=make(root,m=>{
      m.ball(snow,[0,.123,0],[.081,.206,.057])
      m.ball('#ff658b',[0,.127,.036],[.049,.158,.026])
      m.ball('#ffb7b6',[-.011,.152,.052],[.022,.115,.011])
    })
    ear.name=s<0?'Left ear':'Right ear'
    return ear
  })
  return (a,b,t,mate,seed)=>{
    const shutter=accent(t,.413,.43,.495)+accent(t,.711,.73,.791)
    const side=mirror(seed,16)
    reveal(camera,beat(t,.086,.213,mate?.843:.783,.93))
    camera.position.set(a.foot.x+.14*side,a.foot.y+.243+.045*shutter,a.foot.z+.281)
    camera.rotation.set(-.426-.17*shutter,.09*side,.075*shutter)
    reveal(lamp,shutter)
    ears.forEach((ear,i)=>{
      const s=sides[i]
      const appear=beat(t,.516+.043*i,.682+.033*i,mate?.893:.813,.967)
      const flop=accent(t,.725,.828,.938)*i
      ear.position.copy(b.crown)
      ear.position.x=b.foot.x+s*.126+(ear.position.x-b.foot.x)*.44
      ear.position.z=Math.max(ear.position.z,b.foot.z-.195)
      ear.position.y-=.008
      ear.rotation.set(-.31+.521*flop,0,-s*(.244+.081*i+.23*(1-appear)+.32*flop))
      reveal(ear,appear*(1+.12*arc(t,.576,.722)))
    })
  }
}
