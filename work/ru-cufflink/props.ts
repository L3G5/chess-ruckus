import {ExtrudeGeometry,Group,Shape,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import type {Clay} from '../../src/art/sculpt'
import {accent,arc,beat,opposite,phase,ramp} from '../choreography/motion'
import {face,flat,make,reveal,sides,type PropFrame,type Props} from '../props/frame'
import {first,firstClick,glint,offer,second,secondClick} from './marks'

const red='#d41239', navy='#102246', gold='#ffb308', lemon='#fff57a'
function cast(m:Clay,outline:Shape,color:string,depth:number,round:number,z=0){
  const piece=new ExtrudeGeometry(outline,{depth,bevelSize:round,bevelThickness:round,curveSegments:6,bevelSegments:2})
  m.stamp(piece,color,[0,0,z-depth/2])
  piece.dispose()
}

// Cut a generous arch between the two roots. A little blue enamel
// around the porcelain keeps the outline against an ivory jacket.
function tooth(m:Clay){
  const outline=new Shape()
  outline.moveTo(0,.077)
  outline.bezierCurveTo(-.087,.112,-.122,.071,-.098,-.016)
  outline.bezierCurveTo(-.077,-.067,-.089,-.128,-.068,-.128)
  outline.bezierCurveTo(-.036,-.128,-.044,-.018,0,-.018)
  outline.bezierCurveTo(.044,-.018,.036,-.128,.068,-.128)
  outline.bezierCurveTo(.089,-.128,.077,-.067,.098,-.016)
  outline.bezierCurveTo(.122,.071,.087,.112,0,.077)
  cast(m,outline,navy,.028,.022,-.023)
  cast(m,outline,'#fffff6',.042,.013,.015)
  const crown=new Shape()
  crown.moveTo(-.092,.083)
  crown.lineTo(-.118,.17)
  crown.lineTo(-.052,.126)
  crown.lineTo(0,.202)
  crown.lineTo(.052,.126)
  crown.lineTo(.118,.17)
  crown.lineTo(.092,.083)
  crown.closePath()
  cast(m,crown,'#983310',.029,.012)
  cast(m,crown,gold,.032,.006,.031)
  m.block(lemon,[0,.093,.053],[.191,.017,.009],.003)
  for(const s of sides)m.ball(gold,[s*.119,.174,.033],.019)
  m.ball(lemon,[0,.203,.029],.019)
  m.ball(red,[0,.127,.055],[.026,.033,.012])
}

function sleeve(m:Clay){
  m.block(red,[0,0,-.008],[.196,.187,.096],.027)
  for(const k of sides)m.block(gold,[0,k*.068,0],[.2,.019,.095],.008)
  m.drum(navy,[0,0,.042],.026,.026,.007,face,12)
  m.ring('#ffe991',[0,0,.045],.029,.007,flat)
}

function sparkle(m:Clay){
  const star=new Shape()
  star.moveTo(0,.111)
  for(let i=1;i<8;i++){
    const x=i*Math.PI/4,r=i%2?.028:.111
    star.lineTo(Math.sin(x)*r,Math.cos(x)*r)
  }
  star.closePath()
  cast(m,star,'#ffcd21',.007,.004)
  cast(m,star,'#fffef7',.004,.001,.007)
}

const cuffs=(t:number)=>beat(t,.074,.169,.911,.964)
// Tie the sleeves to the wearer's bent arms. Only the small turn
// of the wrists directs the sockets towards the front row.
const yaw=(c:PropFrame)=>Math.atan2(c.root.matrix.elements[8],c.root.matrix.elements[10])
  +c.s*.266*beat(c.t,.108,.234,.613,.708)
const size=(c:PropFrame)=>c.plush?.746:.693
const tilt=-.299

// The lead and shared tracks use the same socket and strike angle,
// including when scrubbing across the instant of handoff.
function socket(c:PropFrame,first:boolean,v:Vector3){
  c.palm(first?c.s:opposite(c.s),0,0,v).applyMatrix4(c.root.matrix)
  const shift=(c.plush?.104:c.human?.109:.094)
  v.x+=Math.sin(yaw(c))*shift
  v.y-=c.plush?.058:.065
  v.z+=Math.cos(yaw(c))*shift
}

function towards(t:number){
  return .088*(ramp(t,first-.029,first)+ramp(t,second-.029,second)-ramp(t,firstClick,offer))
}
export const cufflinkProps:Props={lead:root=>{
  // Keep the enamel rigid while the hand and sleeve squash on impact.
  const stage=new Group()
  stage.matrixAutoUpdate=false
  root.add(stage)
  const pair=['First','Second'].map(name=>{
    const cuff=make(stage,sleeve)
    const jewel=make(cuff,tooth)
    const flash=make(cuff,sparkle)
    cuff.name=name+' cuff'
    jewel.name=name+' link'
    flash.name=name+' sparkle'
    jewel.position.z=.08
    return {cuff,jewel,flash}
  })
  return c=>{
    const {t,s}=c
    stage.matrix.copy(c.root.matrix).invert()
    stage.matrixWorldNeedsUpdate=true
    pair.forEach(({cuff,jewel,flash},i)=>{
      const caught=i?secondClick:firstClick
      const hand=i?opposite(s):s
      const tap=accent(t,caught,caught+.019,caught+.06)
      const bow=accent(t,.79,glint,.925)
      socket(c,!i,cuff.position)
      cuff.rotation.set(tilt,yaw(c),hand*(.232*tap+.14*bow),'YXZ')
      reveal(cuff,cuffs(t))
      reveal(jewel,t<caught?0:size(c)*(1+.102*tap))
      flash.position.set(hand*.077,.142,.152)
      flash.rotation.z=hand*(.31-.88*bow)
      reveal(flash,.66*tap+accent(t,.82+i*.052,glint+i*.058,.898+i*.054))
    })
  }
},partner:root=>{
  const lips=new Group()
  lips.matrixAutoUpdate=false
  lips.name='Whistle'
  root.add(lips)
  return (c,actor)=>{
    const portrait=(actor.mask??actor.head).children.some(o=>o instanceof Cameo)
    const source=portrait&&actor.mask?actor.mask:actor.head
    const [y,z]=c.plush?(portrait?[-.105,.516]:[-.201,.479]):
      c.human?(portrait?[-.087,.234]:[-.074,.161]):portrait?[-.079,.047]:[-.139,.405]
    const pop=towards(c.t)+(c.plush?.028:c.human?.023:.018)
    lips.matrix.copy(root.matrix).invert().multiply(source.matrixWorld)
    lips.position.set(0,y,z+pop).applyMatrix4(lips.matrix)
    lips.matrix.setPosition(lips.position)
    lips.matrixWorldNeedsUpdate=true
  }
},shared:root=>{
  const gem=make(root,tooth)
  gem.name='Flying link'
  const lip=new Vector3(),target=new Vector3()
  return (c,partner)=>{
    const {t}=c
    const early=t<firstClick
    const start=early?first:second,end=early?firstClick:secondClick
    if(t<start-.029||t>=end){gem.visible=false;return}
    const u=phase(t,start,end)
    const rise=arc(u)
    const born=ramp(t,start-.029,start)
    lip.copy(partner.root.getObjectByName('Whistle')!.position).applyMatrix4(partner.root.matrix)
    socket(c,early,target)
    const front=yaw(c),turn=(c.facing??front)-front
    // The wide board can look down a file. Show the broad side of
    // each tooth in the air before it settles flat against the wrist.
    const broadside=Math.atan2(Math.sin(turn),Math.cos(turn))*rise**3
    gem.rotation.set(tilt-.121*rise,front+broadside,c.s*(early?.41:-.47)*rise,'YXZ')
    const n=.08
    target.x+=Math.sin(yaw(c))*Math.cos(tilt)*n
    target.y-=Math.sin(tilt)*n
    target.z+=Math.cos(yaw(c))*Math.cos(tilt)*n
    gem.position.lerpVectors(lip,target,u)
    // Clear the raised fist and the King’s jaw on the way down.
    const away=early?0:(c.plush?-.034:.047)*accent(t,.57,.606,secondClick)
    const line=Math.atan2(partner.foot.x-c.foot.x,partner.foot.z-c.foot.z)
    gem.position.x+=Math.sin(line)*away
    gem.position.z+=Math.cos(line)*away
    const towards=.031*born*(1-u)+(early?-.019:.069)*rise
    gem.position.x+=Math.sin(yaw(c))*towards
    gem.position.z+=Math.cos(yaw(c))*towards
    // Each pop reaches its crest in the clear space between the two
    // actors. The broad view can see a large felt muzzle in profile.
    const crest=rise**(early?2.36:3)
    gem.position.x+=((c.foot.x+partner.foot.x)/2-gem.position.x)*crest
    gem.position.z+=((c.foot.z+partner.foot.z)/2-gem.position.z)*crest
    const gap=Math.hypot(partner.foot.x-c.foot.x,partner.foot.z-c.foot.z)
    gem.position.y+=(early?.943+.207*ramp(gap,1.24,1.39):1.011)*rise
    reveal(gem,born*(.406+(size(c)-.406)*u+.786*rise))
  }
}}
