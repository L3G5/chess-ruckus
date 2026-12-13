import { CylinderGeometry, ExtrudeGeometry, Group, Path, Shape, Vector3 } from 'three'
import { type Clay, type Point, tau } from '../../src/art/sculpt'
import { accent, arc, beat, opposite, phase, ramp } from '../choreography/motion'
import { bronze, face, gold, ink, make, reveal, silk, sides, straw, type Builder } from '../props/frame'
import { clap } from './acting'

/** A curved papier-mâché shell with cutouts over a black lining. */
function mask(m:Clay,sad:boolean){
  const outline=new Shape()
  outline.moveTo(0,-.188)
  outline.bezierCurveTo(.089,-.188,.177,-.052,.177,.138)
  outline.bezierCurveTo(.103,.192,-.103,.192,-.177,.138)
  outline.bezierCurveTo(-.177,-.052,-.089,-.188,0,-.188)
  const surface=(x:number,y:number)=>-1.32*x*x-.59*y*y
  const layer=(color:string,z:number,width:number)=>{
    const shell=new ExtrudeGeometry(outline,{depth:.014,bevelSize:.003,bevelThickness:.003,
      curveSegments:9,bevelSegments:2})
    const p=shell.attributes.position
    for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)+surface(p.getX(j),p.getY(j)))
    shell.computeVertexNormals()
    m.stamp(shell,color,[0,0,z],[width,width,1])
    shell.dispose()
  }
  layer(ink,-.017,1.06)
  for(const s of sides){
    const eye=new Path()
    eye.moveTo(.031*s,.051)
    eye.bezierCurveTo(.042*s,sad?.073:.118,.117*s,sad?.021:.11,.133*s,.054)
    eye.bezierCurveTo(.105*s,.006,.047*s,.002,.031*s,.051)
    outline.holes.push(eye)
  }
  const mouth=new Path()
  if(sad){
    mouth.moveTo(-.093,-.115)
    mouth.bezierCurveTo(-.073,-.007,.073,-.007,.093,-.115)
    mouth.bezierCurveTo(.042,-.091,-.042,-.091,-.093,-.115)
  }else{
    mouth.moveTo(-.104,-.039)
    mouth.bezierCurveTo(-.086,-.165,.086,-.165,.104,-.039)
    mouth.bezierCurveTo(.054,-.069,-.054,-.069,-.104,-.039)
  }
  outline.holes.push(mouth)
  layer(sad?'#2354a8':'#d64100',.001,1.033)
  layer(sad?'#55dafa':'#ffc22e',.013,1)
  for(const s of sides){
    const line=(x:number,y:number):Point=>[s*x,y,surface(x,y)+.031]
    m.tube(ink,[line(.033,sad?.118:.107),line(.075,sad?.091:.131),line(.132,sad?.083:.112)],.011)
    m.tube(straw,[line(0,.155),line(.084,.147),line(.147,.124)],.004)
    if(sad){
      const tear=line(.118,-.012)
      m.ball('#2c60b0',tear,[.015,.033,.008],[0,s*.21,-s*.153])
      m.ball(silk,[tear[0],-.021,tear[2]+.004],[.01,.019,.007])
    }else m.ball('#ef4925',line(.116,-.015),[.022,.019,.007],[0,s*.29,0])
  }
  m.ball(sad?'#8cf7ff':'#ffda64',[0,.026,.032],[.023,.058,.031],[-.54,0,0])
  m.ball(gold,[0,0,.059],[.024,.012,.011])
  m.drum(bronze,[0,0,-.051],.036,.036,.082,face)
}

export const masks:Builder=root=>{
  const pair=[false,true].map(sad=>{
    const shaft=make(root,m=>{
      m.drum('#763619',[0,.095,0],.014,.017,.422)
      for(const y of [-.096,.11,.241])m.drum(gold,[0,y,0],.02,.022,.019)
      m.ball(gold,[0,-.116,0],.023)
      m.drum(gold,[0,.312,0],.038,.038,.053,face)
    })
    shaft.name=sad?'Tragedy handle':'Comedy handle'
    const paper=make(shaft,m=>mask(m,sad))
    paper.position.set(0,.312,.073)
    paper.name=sad?'Tragedy':'Comedy'
    return {sad,shaft,paper}
  })
  return c=>{
    const {t,s}=c
    const size=beat(t,.076,.175,.872,.945)
    const flip=ramp(t,.533,.701)
    const snap=accent(t,.67,.717,.783)
    const first=beat(t,.084,.198,.289,.416)
    const second=beat(t,.305,.434,.646,.765)
    for(const {sad,shaft,paper} of pair){
      const side=sad?opposite(s):s
      const presenting=sad?second:first
      c.grip(shaft,side)
      reveal(shaft,size)
      shaft.rotation.set(-.209+.041*presenting,0,-(c.plush?.247:.141)*side)
      paper.scale.setScalar(c.plush?.774:.902)
      paper.rotation.set(-.246,-side*.131,
        side*(-.147+.243*presenting+(sad?Math.PI*flip+.27*snap:0)))
    }
  }
}

const red='#ec0a25'
function kernel(m:Clay,x=0,y=0,z=0,r=1){
  m.ball('#dc7514',[x,y,z],[.043*r,.033*r,.037*r])
  for(let i=0;i<4;i++){
    const a=2.4*i+.45
    m.ball(i===3?'#ffb632':i===2?'#ffd561':'#fff7cc',[x+.029*r*Math.sin(a),y+.023*r,z+.024*r*Math.cos(a)],
      [.028*r,.037*r,.031*r],[0,a,.41])
  }
}

function bucket(m:Clay) {
  const stripes=10
  for(let i=0;i<stripes;i++){
    const band=new CylinderGeometry(.136,.099,.26,4,1,true,tau*i/stripes,tau/stripes)
    m.stamp(band,i%2?silk:red)
    band.dispose()
  }
  m.drum(silk,[0,-.131,0],.101,.101,.012)
  m.ring(red,[0,-.114,0],.102,.006)
  m.ring(red,[0,.129,0],.132,.014)
  m.ring('#971023',[0,.117,0],.136,.006)
  m.drum(straw,[0,.124,0],.133,.133,.01)
  m.tube(red,[[.121,.087,0],[.176,.082,0],[.184,.056,0],[.184,-.056,0],[.176,-.084,0],[.108,-.088,0]],.025)
  for(let i=0;i<10;i++){
    const a=i*2.4,r=.032*Math.sqrt(i)
    kernel(m,r*Math.cos(a),.143-.0022*i,r*Math.sin(a),.79)
  }
}

export const popcorn:Builder=root=>{
  const tray=new Group()
  root.add(tray)
  const tubs=sides.map(side=>{
    const tub=make(tray,bucket)
    tub.name=side===1?'Right bucket':'Left bucket'
    return tub
  })
  const stars=Array.from({length:10},()=>{
    const puff=make(tray,m=>kernel(m),'matte')
    puff.name='Kernel'
    return puff
  })
  const left=new Vector3(),right=new Vector3()
  return c=>{
    const {t}=c
    const size=beat(t,.086,.173,.849,.951)
    reveal(tray,size)
    if(!tray.visible)return
    c.palm(-1,0,.021,left)
    c.palm(1,0,.021,right)
    tray.position.lerpVectors(left,right,.5)
    const hit=clap(t)
    tray.position.y-=c.plush?.088-.035*hit:c.human?0:.034
    tray.position.z+=c.plush?-.018*hit:.013*hit
    const scale=c.plush?.71:c.human?.958:.844
    const radius=.146*scale+Math.max(0,(right.x-left.x)*.5-(c.plush?.29:.326)*scale)*(1-hit**4)
    const tilt=.137*(1-hit)
    for(const [i,side] of sides.entries()){
      const tub=tubs[i]
      tub.position.set(side*radius,side*(right.y-left.y)*.5,0)
      tub.rotation.z=-side*tilt
      tub.scale.set(scale*side,scale,scale)
    }
    stars.forEach((puff,i)=>{
      const side=sides[i%2]
      const toss=phase(t,.547+i*.0035,.718+i*.016)
      const fly=arc(toss)
      const s=(i%3===1?.79:.982)*scale
      reveal(puff,s*beat(toss,0,.095,.847,1))
      puff.position.set(side*(radius+.05*Math.sin(i*2.43)+(.174-.011*i)*fly),
        .139*scale+(.611-.041*i)*fly,.046*Math.cos(i*2.43)+.017*fly)
      puff.rotation.set(i*1.21+toss*6,0,side*toss*5.1)
    })
  }
}
