import {ExtrudeGeometry,Shape,Vector3} from 'three'
import type {Clay} from '../../src/art/sculpt'
import {arc,beat,phase,ramp,TAU} from '../choreography/motion'
import {face,flat,make,reveal,sides,type Props} from '../props/frame'
import {caught,high,hinge,joint,keyTop,lip,setDown,slam,snatch,strike,toss} from './marks'
import {dip,lidAngle} from './score'

const red='#c91028', dark='#740b22', gold='#ffb719', cream='#ffffe9', black='#09091c'
function ivory(m:Clay,x:number){
  m.block(cream,[x,keyTop-.026,.061],[.052,.052,.197],.005)
}
function piano(m:Clay){
  // All four legs are recessed beneath the case so a plinth can rock.
  for(const s of sides){
    for(const z of [-.077,.106]){
      m.lathe(dark,[[.024,.012],[.019,.04],[.013,.064],[.025,.222],[.036,.278]],
        [s*.192,0,z],flat,10)
      m.drum(gold,[s*.192,.015,z],.025,.027,.03,flat,10)
      m.drum(gold,[s*.192,.229,z],.032,.032,.022,flat,10)
    }
    m.block(red,[s*.259,.337,.01],[.052,.14,.31],.016)
    m.block(gold,[s*.259,.39,.014],[.054,.016,.309],.005)
    m.block(gold,[s*.046,.091,.032],[.038,.02,.136],.009)
    m.tube(gold,[[s*.046,.09,0],[s*.046,.201,0],[s*.046,.262,0]],.008,5,3)
  }
  m.block(red,[0,.271,.003],[.563,.103,.302],.019)
  m.block(gold,[0,.247,.006],[.574,.026,.306],.009)
  m.block(black,[0,.319,.041],[.468,.033,.224],.004)
  m.block(dark,[0,.367,-.095],[.531,.208,.107],.024)
  m.block(gold,[0,.444,-.078],[.557,.03,.08],.008)
  for(let k=0;k<8;k++)if(k!==1)ivory(m,(k-3.5)*.056)
  for(const k of [-3,-2,0,1,2])m.block(black,[k*.056,.398,.017],[.034,.041,.116],.007)
}

function fallboard(m:Clay){
  m.block(red,[0,0,lip/2],[.566,.044,lip+.021],.015)
  m.block(red,[0,-.05,lip+.024],[.563,.134,.024],.006)
  m.block(gold,[0,-.103,lip+.024],[.566,.021,.027],.006)
  m.block(gold,[0,0,lip+.021],[.566,.045,.023],.006)
  m.block(dark,[0,-.021,.103],[.437,.012,.109],.005)
  // A lyre in brass on the underside of the cover.
  for(const s of sides){
    m.tube(gold,[[s*.058,-.031,.135],[s*.046,-.031,.06],[0,-.031,.056]],.009,5,6)
    m.block(gold,[s*.015,-.031,.094],[.008,.009,.08],.003)
    m.ball(gold,[s*.163,-.029,.104],.012)
  }
  m.block(gold,[0,-.031,.124],[.101,.014,.013],.005)
  m.block(gold,[0,.024,.159],[.135,.027,.029],.011)
}

// A copper with a golden rim and a rather suspicious pair of buttonholes.
function coin(m:Clay){
  m.drum('#9b370d',[0,0,0],.129,.129,.037,face)
  m.drum('#ff9f0a',[0,0,0],.113,.113,.043,face)
  for(const s of sides){
    m.ring('#ffe562',[0,0,s*.022],.107,.015,flat)
    for(const q of sides)m.drum('#562209',[q*.038,-.024,s*.022],.021,.021,.007,face,10)
    m.tube('#7a210a',[[-.061,.062,s*.025],[-.044,.022,s*.025],[0,.065,s*.025],
      [.044,.022,s*.025],[.061,.062,s*.025]],.012,6,9)
  }
}

function quaver(m:Clay){
  const s=new Shape()
  s.moveTo(-.022,-.062)
  s.bezierCurveTo(-.143,-.037,-.208,-.176,-.101,-.18)
  s.bezierCurveTo(-.045,-.184,.012,-.147,.012,-.103)
  s.lineTo(.012,.109)
  s.bezierCurveTo(.067,.091,.13,.05,.088,-.036)
  s.bezierCurveTo(.182,.046,.078,.136,.012,.192)
  s.lineTo(-.022,.192)
  s.closePath()
  for(const [depth,bevel,color,z] of [[.026,.022,'#071a4b',-.024],[.037,.01,'#20f9e4',.022]] as const){
    const outline=new ExtrudeGeometry(s,{depth,bevelSize:bevel,bevelThickness:bevel,curveSegments:8,bevelSegments:2})
    m.stamp(outline,color,[0,0,z-depth/2])
    outline.dispose()
  }
  m.ball('#e4fffc',[-.093,-.099,.055],[.035,.016,.009],[0,0,.443])
}

export const budgetProps:Props={shared:root=>{
  const box=make(root,piano),lid=make(box,fallboard),key=make(box,m=>ivory(m,-.14))
  const cash=make(root,coin)
  const note=make(root,quaver)
  box.name='Piano'
  key.name='Ivory'
  lid.name='Lid'
  cash.name='Penny'
  note.name='Quaver'
  lid.position.set(0,joint,hinge)
  const toward=new Vector3(),front=new Vector3(),center=new Vector3(),tip=new Vector3()
  return (c,q)=>{
    const {t,s}=c
    toward.subVectors(q.foot,c.foot).setY(0).normalize()
    front.set(s*toward.z,0,-s*toward.x)
    center.lerpVectors(c.foot,q.foot,.5).setY(c.floor)
    const yaw=Math.atan2(front.x,front.z)
    const lens=c.facing??yaw
    const show=beat(t,.073,.147,.61,.674)
    box.position.copy(center)
    box.position.y+=.14*arc(t,.073,setDown)+.035*arc(t,.61,.674)
    box.rotation.y=yaw
    reveal(box,show)
    box.scale.x*=s*.897
    lid.rotation.x=-lidAngle(t)
    key.position.y=-dip(t)
    if(q.human&&t>.343&&t<.422){
      // The player who promoted can have a longer index finger than the
      // regular Queen. Use the end of that finger from ru-palms/fingers.
      q.palm(q.s,.012,.15882,tip,-.0405*q.s).applyMatrix4(q.root.matrix)
      key.position.y=Math.max(-.041,Math.min(key.position.y,tip.y-c.floor-keyTop))
    }

    // The coin arcs across the keyboard, pauses and springs back
    // just as the Queen leans in. Endpoints use the actual palm.
    const out=phase(t,toss,.416),back=phase(t,snatch,caught)
    const float=ramp(t,toss,.42)*(1-ramp(t,snatch,caught))
    const launch=arc(out),pluck=arc(back)
    const size=beat(t,.142,.218,.599,.677)
    c.palm(c.s,0,0,cash.position).applyMatrix4(c.root.matrix)
    cash.position.y+=size*(c.plush?.172:c.human?.149:.156)
    cash.position.addScaledVector(front,.065)
    center.addScaledVector(toward,-.169).addScaledVector(front,c.plush?.148:.231)
    center.y+=.979
    cash.position.lerp(center,float)
    cash.position.y+=.36*launch+.177*pluck
    // Give the broad Festival beard room without swinging into the
    // occupied corner of a diagonal. The coin turns face out at the top.
    const clearHat=c.plush?.082-.144*ramp(t,.301,.339):.018
    const clearBeard=c.plush?.137+.038*ramp(t,.503,.521):.102
    cash.position.addScaledVector(front,clearHat*launch+clearBeard*pluck)
      .addScaledVector(toward,(c.plush?.214:.184)*launch+(c.plush?.125:.068)*pluck)
    cash.rotation.set(-.401,lens+.381*Math.sin(TAU*out)-.42*pluck,s*(.107+TAU*(out+back)),'YXZ')
    reveal(cash,size*(.618+.427*float+.274*launch+.364*pluck))

    // A single bright note springs out of the paid key. It has to
    // squeeze back in before the lid can shut on the keyboard.
    const air=beat(t,strike+.016,high,.501,.568)
    note.position.copy(box.position).addScaledVector(toward,.108+.029*arc(t,.414,high)-.008*air-.238*ramp(t,.499,.546)).addScaledVector(front,.069+.067*air)
    note.position.y+=keyTop+1.013*air
    note.rotation.set(-.336,lens,-.269+.519*air,'YXZ')
    reveal(note,beat(t,strike+.021,.447,.516,slam-.025))
  }
}}
