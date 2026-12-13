import {barbersKit,porcelain,wallpaper} from './shops'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { flat, make, reveal, sides } from '../props/frame'
import { assembly, ivory, walnut } from '../ru-props/helpers'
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
    for(const s of sides)arm(p,s,(.219+.041*pull)*s,
      .343+s*.17*slope+.027*ripple+.049*stick,.374,-s*.66,'fist')
    blink(p,accent(t,.646,.689,.741))
  },
  build(root){
    const sheet=assembly(root,'Straight if you lean')
    const {cloth,rolls}=wallpaper(sheet)
    return (a,{t,visible,setup,take,last})=>{
      const open=ramp(t,.207,.487)
      const stick=last?ramp(t,.32,.613):0
      const bump=take?beat(t,.264,.39,.59,.715)*wave(t,4.66):0
      const length=.048+.24*open+.067*stick
      sheet.position.copy(a.middle)
      sheet.position.z+=.133+.018*bump+.037*a.tilt
      sheet.position.y-=.019+.021*a.tilt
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
    p.headYaw=setup?.335*wave(t,1.229):middle?.331*ramp(t,.285,.52):move?-.298:take?.403:-.12
    p.lookX=1.5*p.headYaw
    p.headRoll=.139*breakIt-.096*relief
    p.face=setup?'oops':middle?'scared':move?'sad':take?'angry':t<.372?'shock':'smile'
    arm(p,-1,-.413,.339+.025*quiver+.058*breakIt,.263,-1.259)
    if(take)arm(p,1,.347+.078*point,.426+.142*point,.148,-.778,'point')
    else if(setup)arm(p,1,.411,.579,.13,-.31,'point')
    else arm(p,1,.369,.391-.029*quiver+.068*teeth-.054*relief,.144,-.61)
    if(t<.151||t>.829)p.left.gesture='fist'
    blink(p,accent(t,.586,.641,.735))
  },
  build(root){
    const set=assembly(root,'Fine china')
    const {saucer,cup}=porcelain(set)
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
    p.headYaw=setup?-.378*cut:move?.358*fashion:take?-.366*drop:.253*drop
    if(move)p.lookX=.86*fashion
    p.face=setup?'smile':move?'smug':last?'scared':t<.47?'angry':'shock'
    arm(p,-1,-.304-.069*cut,.341+.169*cut-.091*drop,.228,-.214+.539*cut,'fist')
    arm(p,1,.348+.073*fashion,.408+.13*fashion+.161*help-.126*drop,.143,-.779-1.175*drop,middle||move?'point':'open')
    blink(p,accent(t,.482,.511,.577))
  },
  build(root){
    const {comb,whiskers}=barbersKit(root)
    const point=new Vector3(),end=new Vector3(),orientation=new Quaternion(),flatQ=new Quaternion(),turn=new Matrix4()
    return (a,{t,visible,setup,middle,move,take,last})=>{
      const cut=beat(t,.172,.391,.477,.689)
      comb.position.copy(a.left)
      comb.position.z+=.069
      comb.rotation.set(-.16-.232*a.tilt,.073,-.36+.913*cut)
      reveal(comb,visible)
      const face=a.portrait?a.print:a.face
      orientation.setFromRotationMatrix(turn.extractRotation(face)).normalize()
      for(const [i,s] of sides.entries()){
        const m=whiskers[i]
        const fall=middle&&s===1||take&&s===-1?phase(t,.423,.733):0
        const rise=middle&&s===-1?ramp(t,.224,.446):0
        const oneSide=(move||take)&&s===1
        const grow=last?ramp(t,.213+i*.114,.562+i*.157):1
        // Fit whiskers just over the enamel, irrespective of the print’s
        // scale or the small tilt of a human portrait.
        if(a.portrait)point.set(0,-.348,.396).applyMatrix4(face)
        else point.set(0,a.puppet?-.083:-.057,a.puppet?.329:a.carved?.092:.231).applyMatrix4(face)
        end.set(s*.194,.04+.049*arc(t,.733,.826),.392)
        m.position.copy(point).lerp(end,fall*fall)
        m.position.z+=.172*arc(fall)
        m.quaternion.copy(orientation).slerp(flatQ,fall)
        m.rotateZ(-.674*rise+.22*(setup?cut:0)+Math.PI*2*fall)
        reveal(m,oneSide?0:visible*(a.puppet?1:a.carved?.831:.77)*grow)
      }
    }
  },
}

export const bishops:Section={paper,china,barber}
