import {
  BufferGeometry, Color, DynamicDrawUsage, ExtrudeGeometry, Float32BufferAttribute, Group, Shape, Sphere, Vector3,
} from 'three'
import { Cameo } from '../../src/art/cameo'
import { details, part, type Clay } from '../../src/art/sculpt'
import { accent, beat, ramp, TAU } from '../choreography/motion'
import { across, bronze, face, flat, gold, ink, make, reveal, ruby, sides, straw, type Builder } from '../props/frame'
import { choke, crow, escape, gust, lean, puff } from './acting'

const vermilion='#ff1736', butter='#ffdf46', sapphire='#0067da', teal='#009da4'

/** A continuous flattened tube. The paper passes the tangent of the
 * roll as the air enters. The length and the striping stay constant. */
function paper(root:Group,length:number,tint:string,bands:number){
  const rings=bands*6, cols=12
  const geo=new BufferGeometry()
  const position=new Float32BufferAttribute(new Float32Array((rings+1)*cols*3),3)
  const color=new Float32BufferAttribute(new Float32Array(position.count*3),3)
  const paint=[new Color(tint),new Color('#fff5c6')],selvage=new Color('#ffaa13')
  const indices:number[]=[]
  for(let i=0;i<=rings;i++)for(let j=0;j<cols;j++){
    const k=i*cols+j,next=i*cols+(j+1)%cols
    const c=j===3||j===9?selvage:paint[Math.floor((i+2*Math.sin(j*TAU/cols)+3)/6)%2]
    color.setXYZ(k,c.r,c.g,c.b)
    if(i<rings)indices.push(k,next,k+cols,k+cols,next,next+cols)
  }
  // The sealed paper seam across the tip holds the second puff.
  const end=rings*cols
  for(let j=1;j<cols-1;j++)indices.push(end,end+j,end+j+1)
  geo.setAttribute('position',position.setUsage(DynamicDrawUsage))
  geo.setAttribute('color',color)
  geo.setIndex(indices)
  geo.boundingSphere=new Sphere(new Vector3(),length+.13)
  const ribbon=part(geo,details)
  ribbon.name=tint===vermilion?'Red curl':'Blue curl'
  root.add(ribbon)
  let previous=-1
  function roll(pressure:number){
    if(previous===pressure)return
    previous=pressure
    const tangent=.045+(length-.174)*pressure
    const step=length/rings
    let x=0,y=0,angle=0
    // Squared radius varies linearly with paper remaining. A full turn
    // leaves twenty thousandths of a square for the next layer.
    for(let i=0;i<=rings;i++){
      const s=step*i
      const folded=Math.min(step,Math.max(0,s-tangent))
      if(i) {
        const turn=folded/Math.sqrt(.00165+.0072*(length-s+folded*.5))
        x+=step*Math.cos(angle+turn*.5)
        y+=step*Math.sin(angle+turn*.5)
        angle+=turn
      }
      const deep=.0066+.05*pressure*ramp(tangent-s,0,.12)
      const wide=.083-.012*pressure
      for(let j=0;j<cols;j++){
        const a=TAU*j/cols
        const d=deep*Math.cos(a)
        position.setXYZ(i*cols+j,x-d*Math.sin(angle),y+d*Math.cos(angle),wide*Math.sin(a))
      }
    }
    position.needsUpdate=true
    geo.computeVertexNormals()
  }
  roll(0)
  return {ribbon,roll}
}

export const partyBlower:Builder=root=>{
  const yoke=make(root,m=>{
    m.drum('#285876',[0,0,-.068],.034,.02,.147,face,16)
    m.ring(gold,[0,0,-.081],.026,.006,flat,14)
    m.ball('#007687',[0,0,0],.055)
    m.ring(gold,[0,0,.036],.035,.009,flat,14)
    m.ball(butter,[0,0,.043],[.027,.027,.018])
  })
  yoke.name='Mouthpiece'
  const ends=[paper(root,.797,vermilion,8),paper(root,1.039,sapphire,10)]
  const sockets=ends.map((_,i)=>{
    const color=i?sapphire:vermilion
    const cone=make(root,m=>{
      m.drum(color,[0,.5,0],.041,.026,1,flat,14)
      for(const y of [.29,.44,.59])m.drum(gold,[0,y,0],.027+y*.016,.026+y*.016,.059,flat,14)
    })
    cone.name=i?'Blue stem':'Red stem'
    const nozzle=make(root,m=>{
      m.block(color,[-.023,0,0],[.062,.068,.157],.023)
      m.block(gold,[-.009,0,0],[.016,.075,.165],.006)
      m.block(straw,[-.001,0,0],[.008,.051,.149],.003)
    })
    nozzle.name=i?'Blue valve':'Red valve'
    return {cone,nozzle}
  })
  const palm=new Vector3(),delta=new Vector3(),up=new Vector3(0,1,0)
  return (c,actor)=>{
    const {s,t}=c
    const full=beat(t,.151,.206,.693,.748)
    const pin=choke(t),red=puff(t),blue=escape(t)
    // The carved horse carries a sideways portrait. Its muzzle remains
    // visible. On the frontal casts, lift the pipe clear of the print.
    const photo=actor.head.children.some(o=>o instanceof Cameo)
    const mouth=c.plush?-.205:c.human?-.101:-.14
    const depth=c.plush?(photo?.526:.461):c.human?(photo?.234:.147):.389
    yoke.position.set(0,mouth,depth+.139).applyMatrix4(actor.head.matrix)
    yoke.quaternion.copy(actor.head.quaternion)
    reveal(yoke,full)
    yoke.scale.z=1
    for(const [i,{ribbon,roll}] of ends.entries()){
      const k=i?-s:s
      const pressure=i?blue:red
      const weight=full*(i?.22+.78*beat(t,.527,.58,.727,.781):1)
      const {cone,nozzle}=sockets[i]
      reveal(ribbon,weight)
      reveal(cone,weight)
      reveal(nozzle,weight)
      if(!ribbon.visible)continue
      ribbon.position.copy(yoke.position)
      ribbon.position.x+=k*(i?.173:.219)*weight
      ribbon.position.z+=.051*weight
      // Keep the red roll tucked against the palm as the jaw moves.
      if(!i){
        c.palm(s,c.plush?-.141:c.human?-.106:-.12,.089,palm)
        palm.y-=.083
        palm.x-=s*.044
        ribbon.position.lerp(palm,pin*full)
        // On the long muzzle the roll travels around the rim on release.
        if(c.plush&&photo)ribbon.position.z+=.21*pin*(1-full)
      }
      const pop=i?accent(t,.6,.64,.717):accent(t,.279,.317,.363)
      ribbon.rotation.set(-.236,0,k*(.082+.083*pop))
      ribbon.scale.x=k*weight
      nozzle.position.copy(ribbon.position)
      nozzle.quaternion.copy(ribbon.quaternion)
      nozzle.scale.x=k*weight
      cone.position.copy(yoke.position)
      delta.subVectors(ribbon.position,yoke.position)
      delta.x-=k*.027*weight
      cone.scale.y=delta.length()
      cone.quaternion.setFromUnitVectors(up,delta.normalize())
      roll(pressure)
    }
  }
}

function relief(m:Clay,tint:string,outline:Shape,depth:number,z=0){
  const blank=new ExtrudeGeometry(outline,{depth,curveSegments:9,bevelEnabled:true,
    bevelSegments:2,bevelThickness:.005,bevelSize:.004})
  m.stamp(blank,tint,[0,0,z-depth/2])
  blank.dispose()
}

/** Hammered copper pointer with a pair of forked tail vanes. */
function pointer(m:Clay){
  const arrow=new Shape()
  arrow.moveTo(-.376,.094)
  arrow.lineTo(-.216,.094)
  arrow.lineTo(-.138,.035)
  arrow.lineTo(.199,.035)
  arrow.lineTo(.163,.123)
  arrow.lineTo(.425,0)
  arrow.lineTo(.163,-.123)
  arrow.lineTo(.199,-.035)
  arrow.lineTo(-.138,-.035)
  arrow.lineTo(-.216,-.094)
  arrow.lineTo(-.376,-.094)
  arrow.lineTo(-.298,0)
  arrow.closePath()
  relief(m,vermilion,arrow,.056)
  for(const k of sides){
    m.tube(gold,[[-.32,0,k*.03],[-.05,0,k*.03],[.349,0,k*.03]],.008)
    m.tube(straw,[[.224,.065,k*.031],[.362,0,k*.031],[.224,-.065,k*.031]],.01)
    for(const x of [-.308,-.257]){
      m.tube(straw,[[x,.081,k*.031],[x+.082,0,k*.031],[x,-.081,k*.031]],.009)
    }
    // Feet and curled toes clamp the arrow from above.
    const x=k*.046
    m.drum(bronze,[x,.083,0],.011,.016,.119,flat,9)
    m.tube(gold,[[x-.027,.035,0],[x,.053,0],[x+.052,.037,0]],.012)
  }
  m.drum(bronze,[0,0,0],.059,.059,.087,face,18)
  m.ball(butter,[0,0,0],[.043,.043,.061])
  // Sweep the three shades of verdigris into loose sickle feathers.
  for(let i=0;i<3;i++){
    const plume=new Shape(),u=i*.054
    plume.moveTo(-.053,.189)
    plume.bezierCurveTo(-.199,.421-u,-.348+u,.368-u,-.294+u,.155-.032*i)
    plume.bezierCurveTo(-.271+u,.312-u,-.223,.279-u,-.076,.155)
    plume.closePath()
    relief(m,[teal,'#0e4ca7','#26c6cc'][i],plume,.036,.017*i)
  }
  m.ball('#ffaf0d',[.003,.197,0],[.157,.113,.098],[0,0,-.32])
  m.ball(butter,[.096,.235,0],[.091,.128,.084],[0,0,-.283])
  m.ball('#ffc21e',[.127,.331,0],[.086,.083,.07])
  // The comb and wattles are enamel drops.
  for(const [x,y,r] of [[.058,.391,.046],[.109,.412,.056],[.159,.406,.041]]){
    m.ball(vermilion,[x,y,0],[.032,r,.028],[0,0,.378])
  }
  m.ball(ruby,[.194,.292,0],[.028,.041,.021],[0,0,-.44])
  for(const k of sides){
    m.ball('#fff3cb',[.159,.352,k*.056],[.035,.038,.018])
    m.ball(ink,[.168,.355,k*.07],[.018,.022,.009])
    m.ball('#ffffff',[.173,.362,k*.078],.006)
    m.ball('#fa6630',[.127,.295,k*.071],[.034,.032,.012])
  }
  m.drum('#f4750d',[.227,.331,0],.005,.036,.108,[0,0,-1.443],10)
}

export const weathercock:Builder=root=>{
  const mast=make(root,m=>{
    m.lathe('#10426e',[[0,-.18],[.031,-.178],[.035,-.151],[.034,.095],[.027,.141],[.019,.328],[0,.357]])
    m.ball(gold,[0,-.161,0],[.044,.04,.044])
    m.ball(gold,[0,.269,0],[.054,.068,.054])
    for(const y of [-.11,.106,.159,.247,.277,.305]){
      m.ring(y===.277?ruby:gold,[0,y,0],y>.19?.046:y>.151?.025:.034,.008)
    }
  })
  mast.name='Staff'
  const vane=make(mast,pointer)
  vane.name='Weathercock'
  vane.position.y=.356
  vane.scale.setScalar(.91)
  const jaw=make(vane,m=>m.drum('#dd4a12',[.04,0,0],.022,.007,.092,across,10))
  jaw.position.set(.193,.315,0)
  jaw.name='Beak'
  const wings=sides.map(s=>{
    const wing=make(vane,m=>{
      for(let i=0;i<3;i++){
        m.ball(i===2?'#ec5911':'#f68d0a',[-.093,.034-.042*i,0],[.119-.016*i,.033,.023],[0,0,.092*i])
      }
      m.ball(butter,[-.028,.018,.004*s],[.094,.067,.032])
      m.ball('#ffd880',[-.043,.036,.026*s],[.062,.024,.012])
      m.ball(bronze,[0,0,.043*s],[.022,.022,.009])
    })
    wing.name='Wing'
    wing.position.set(.027,.201,.086*s)
    return wing
  })
  return c=>{
    const {t,s}=c
    const turn=gust(t),call=crow(t),follow=lean(t)
    const recoil=accent(t,.52,.546,.593)
    reveal(mast,beat(t,.186,.221,.679,.727))
    c.grip(mast,s)
    mast.rotation.set(-.419-c.pitch*.5-.064*call,0,-s*(.452-.013*follow),'ZXY')
    vane.rotation.y=s*(Math.PI*(1-turn)-.41*(1-ramp(t,.215,.293))+.284*recoil-.086*follow)
      +(s<0?Math.PI:0)
    jaw.rotation.z=-.189-.568*call
    const flap=accent(t,.501,.563,.617)+.705*accent(t,.607,.648,.701)
    for(const [i,wing] of wings.entries()){
      wing.rotation.set(0,sides[i]*(.313+.798*flap),-.182-.64*flap)
    }
  }
}
