import { Quaternion, Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { across, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, ivory, teal, walnut } from '../ru-props/helpers'
import { arm, type Routine, type Section } from './stage'

const paper:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const slope=setup?.312*ramp(t,.411,.692):.52
    const tilt=move?ramp(t,.321,.636):0
    const ripple=take?beat(t,.264,.39,.59,.715)*wave(t,4.66):0
    const stick=last?ramp(t,.32,.613):0
    const pull=stick*Math.abs(wave(t,2.871))
    p.pitch=.047*ripple-.102*pull
    p.roll=middle?.084*wave(t,1.761):last?.15*pull:0
    p.headRoll=slope*tilt-.091*ripple-.122*stick
    p.headPitch=.173*(1-tilt)+.072*pull
    p.headYaw=setup?.36*wave(t,1.627):middle?.251:take?.236*ripple:0
    p.stretch=1+.103*pull+.143*Math.abs(ripple)-(middle?.087:0)
    p.face=setup?'angry':middle?'smile':move?'smug':take?'shock':'oops'
    for(const s of sides)arm(p,s,(.199+.057*pull)*s,
      .387+s*.19*slope+.051*ripple+.073*stick,.214,-s*.66,'fist')
    blink(p,accent(t,.646,.689,.741))
  },
  build(root){
    const sheet=assembly(root,'Straight if you lean')
    const cloth=make(sheet,m=>{
      m.block('#e8d695',[0,0,0],[.402,1,.015],.006)
      for(let i=-3;i<=3;i++){
        const x=i*.054
        m.block(i%2?teal:'#f5824a',[x,0,.009],[i%2?.021:.042,.99,.009],.002)
        if(i%2===0){
          for(let j=-1;j<=1;j++)m.block(ivory,[x,.286*j,.017],[.029,.064,.006],.002,[0,0,.27])
        }
      }
    },'matte')
    const rolls=sides.map(s=>make(sheet,m=>{
      m.drum(teal,[0,0,0],.042,.042,.427,across)
      for(const k of sides){
        m.drum(ivory,[k*.216,0,0],.043,.043,.012,across)
        m.drum(walnut,[k*.223,0,0],.024,.024,.014,across)
      }
      for(let i=-2;i<=2;i++)m.drum(s>0?amber:ivory,[i*.081,0,0],.043,.043,.016,across)
    }))
    return (a,{t,visible,setup,take,last})=>{
      const open=ramp(t,.207,.487)
      const stick=last?ramp(t,.32,.613):0
      const bump=take?beat(t,.264,.39,.59,.715)*wave(t,4.66):0
      const length=.048+.24*open+.067*stick
      sheet.position.copy(a.middle)
      sheet.position.z+=.119+.021*bump+.042*a.tilt
      sheet.position.y-=.023+.046*a.tilt
      sheet.rotation.set(-.07-.124*a.tilt,.06+bump*.156,setup?.312*ramp(t,.411,.692):.52)
      cloth.scale.y=length
      rolls[0].position.y=-length*.5
      rolls[1].position.y=length*.5
      for(const [i,o] of rolls.entries())o.rotation.x=(i?1:-1)*open*3.2
      reveal(sheet,visible)
    }
  },
}

const china:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const quiver=wave(t,9.55)*beat(t,.128,.216,middle?.364:.718,middle?.486:.814)
    const teeth=middle?wave(t,9.55)*beat(t,.418,.514,.75,.814):0
    const relief=last?ramp(t,.374,.697):0
    const breakIt=move?ramp(t,.38,.577):0
    const point=take?ramp(t,.283,.528):0
    p.stretch=1+.033*teeth-.131*breakIt-.163*relief+.071*point
    p.pitch=.036*quiver
    p.headPitch=.157+.089*teeth-.13*point-.267*relief
    p.headYaw=setup?.423*wave(t,1.229):middle?.365*ramp(t,.285,.52):move?-.367:take?.469:-.12
    p.headRoll=.139*breakIt-.096*relief
    p.face=setup?'oops':middle?'scared':move?'sad':take?'angry':t<.372?'shock':'smile'
    arm(p,-1,-.106,.348+.03*quiver+.078*breakIt,.25,-.94)
    if(take)arm(p,1,.164+.12*point,.468+.147*point,.202,-.678,'point')
    else if(setup)arm(p,1,.107,.581,.189,.417,'point')
    else arm(p,1,.21,.43-.037*quiver+.083*teeth-.073*relief,.197,-.27)
    blink(p,accent(t,.586,.641,.735))
  },
  build(root){
    const set=assembly(root,'Fine china')
    const saucer=make(set,m=>{
      m.lathe(ivory,[[0,0],[.104,0],[.155,.035],[.151,.048],[.091,.022],[0,.021]])
      m.ring('#2248a1',[0,.042,0],.153,.008)
      m.ring(gold,[0,.031,0],.123,.005)
    })
    const cup=make(set,m=>{
      m.lathe('#f8efe3',[[0,0],[.064,0],[.079,.032],[.091,.111],[.091,.136],[.081,.136],[.071,.055],[0,.044]])
      m.ring(gold,[0,.136,0],.087,.007)
      m.ring('#264aa5',[0,.032,0],.077,.009)
      m.ring(ivory,[.111,.081,0],.038,.011,flat)
      for(let i=0;i<10;i++){
        const u=i*.628
        m.ball('#164893',[.086*Math.sin(u),.087,.086*Math.cos(u)],[.013,.024,.011],[0,u,.42])
      }
    })
    const scoop=make(set,m=>{
      m.block('#35647d',[0,.017,0],[.264,.025,.194],.007)
      for(const s of sides)m.block('#264d63',[s*.124,.039,0],[.018,.079,.196],.007)
      m.block('#204665',[0,.038,-.081],[.254,.074,.028],.006)
      m.drum(walnut,[.148,.034,-.104],.021,.021,.21,[.068,-.387,1.36])
      for(let i=-1;i<=1;i++){
        m.block(ivory,[i*.063,.084,.021],[.061,.093,.025],.009,[.28*i,.413,-.614+i*.26])
        m.block('#2046af',[i*.063,.1,.041],[.054,.014,.012],.004,[.28*i,.413,-.614+i*.26])
      }
      m.ring(ivory,[.053,.096,-.014],.037,.009,flat)
    })
    return (a,{t,visible,middle,move})=>{
      const tremble=wave(t,9.55)*beat(t,.128,.216,middle?.364:.718,middle?.486:.814)
      set.position.copy(a.left)
      set.position.y+=(a.puppet?-.003:.008)-.063*a.tilt
      set.position.z+=.091+.051*a.tilt
      set.rotation.set(-.083*a.tilt,-.159,.061*tremble)
      const swap=move?ramp(t,.367,.534):0
      cup.position.y=.022+.033*Math.abs(tremble)
      cup.rotation.z=.094*tremble+.678*swap
      reveal(saucer,1-swap)
      reveal(cup,1-swap)
      reveal(scoop,swap)
      reveal(set,visible*(1-.031*a.tilt))
    }
  },
}

const barber:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const cut=beat(t,.172,.391,.477,.689)
    const drop=middle||take?ramp(t,.47,.697):0
    const fashion=move?ramp(t,.282,.589):0
    const help=last?wave(t,2.29):0
    p.stretch=1+.107*fashion-.126*drop+.074*Math.abs(help)
    p.headPitch=-.098*cut+.358*drop
    p.headRoll=.264*fashion-.134*help
    p.headYaw=setup?-.378*cut:move?.496*fashion:take?-.366*drop:.253*drop
    p.face=setup?'smile':move?'smug':last?'scared':t<.47?'angry':'shock'
    arm(p,-1,-.197,.349+.186*cut-.101*drop,.238,-.214+.539*cut,'fist')
    arm(p,1,.284,.434+.147*fashion+.172*help-.145*drop,.191,-.718-1.256*drop,middle||move?'point':'open')
    blink(p,accent(t,.482,.511,.577))
  },
  build(root){
    const comb=make(root,m=>{
      m.block('#b9313c',[0,0,0],[.243,.037,.026],.01)
      m.block(gold,[-.063,-.001,.012],[.057,.015,.007],.003)
      for(let i=-5;i<=5;i++)m.block('#ec6032',[.022*i,.047,0],[.012,.083,.018],.005)
    })
    const whiskers=sides.map(s=>make(root,m=>{
      m.tube('#673119',[[s*.005,.003,0],[s*.043,.008,.012],[s*.107,-.016,.013],[s*.151,.011,0]],.022)
      m.ball('#8c4521',[s*.063,.004,.008],[.055,.033,.026],[0,0,-s*.219])
      m.ball('#492219',[s*.147,.014,0],.018)
      m.ball('#efb361',[s*.143,.018,.016],.009)
    }))
    const point=new Vector3(),end=new Vector3(),orientation=new Quaternion(),flatQ=new Quaternion()
    return (a,{t,visible,setup,middle,move,take,last})=>{
      const cut=beat(t,.172,.391,.477,.689)
      comb.position.copy(a.left)
      comb.position.z+=.069
      comb.rotation.set(-.16-.232*a.tilt,.073,-.36+.913*cut)
      reveal(comb,visible)
      orientation.setFromRotationMatrix(a.face).normalize()
      for(const [i,s] of sides.entries()){
        const m=whiskers[i]
        const fall=middle&&s===1||take&&s===-1?phase(t,.423,.733):0
        const rise=middle&&s===-1?ramp(t,.224,.446):0
        const oneSide=(move||take)&&s===1
        const grow=last?ramp(t,.213+i*.114,.562+i*.157):1
        point.set(0,a.puppet?-.083:-.057,a.puppet?.271:a.carved?.072:.191).applyMatrix4(a.face)
        end.set(s*.194,.04+.049*arc(t,.733,.826),.392)
        m.position.copy(point).lerp(end,fall*fall)
        m.quaternion.copy(orientation).slerp(flatQ,fall)
        m.rotateZ(-.674*rise+.22*(setup?cut:0)+Math.PI*2*fall)
        reveal(m,oneSide?0:visible*(a.puppet?1:a.carved?.831:.77)*grow)
      }
    }
  },
}

export const bishops:Section={paper,china,barber}
