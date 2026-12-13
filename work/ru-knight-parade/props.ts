import { BufferGeometry, Float32BufferAttribute, Quaternion, Vector3 } from 'three'
import { Cameo } from '../../src/art/cameo'
import type { Clay, Point } from '../../src/art/sculpt'
import { TAU, accent, beat } from '../choreography/motion'
import { bronze, flat, gold, make, reveal, sides, silk, straw, type Builder } from '../props/frame'
import { crossTips, drumTime, recoil, skiTime, splits, stickStrike, upArms } from './acting'

const red='#ff1537',blue='#007ce8',navy='#122245',sun='#ffc72c',snow='#fff4d8'
const up=new Vector3(0,1,0)

/** Bent ash runners. The inlay follows the same curved surface as the toe. */
function runner(m:Clay,paint:string){
  const path=(z:number,x:number,y:number):Point=>{
    const u=Math.max(0,(z-.802)/.309)
    const nose=Math.min(1,Math.max(0,(z-1.06)/.05))
    const tail=Math.max(0,(-z-.394)/.047)
    const width=(.097+.016*u)*(1-.41*tail**2-.73*nose**2)
    return [x*width,y+.198*u**2-.017,.739+Math.min(0,z-.739)+Math.max(0,z-.739)*(1-.22*u*u)]
  }
  const patch=(color:string,rows:Point[][])=>{
    const g=new BufferGeometry(),idx:number[]=[]
    const n=rows[0].length
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){
      const k=i+j*n
      idx.push(k,k+n,k+1,k+n,k+n+1,k+1)
    }
    g.setAttribute('position',new Float32BufferAttribute(rows.flat(2),3))
    g.setIndex(idx)
    g.computeVertexNormals()
    m.stamp(g,color)
    g.dispose()
  }
  const line=[-.441,-.428,-.408,-.394,.069,.36,.599,.802,.845,.88,.918,.945,.975,1,1.035,1.06,1.082,1.097,1.11]
  const strip=(color:string,a:number,y:number,b:number,h:number)=>patch(color,line.map(z=>[path(z,a,y),path(z,b,h)]))
  strip(paint,1,-.04,-1,-.04)
  strip(straw,.73,-.041,.54,-.041)
  strip(straw,-.54,-.041,-.73,-.041)
  strip(navy,.081,-.041,-.081,-.041)
  strip(paint,-.89,0,.89,0)
  for(const k of sides){
    strip(sun,.89*k,k===1?0:-.008,k,k===1?-.008:0)
    strip(paint,k,k===1?-.008:-.031,k,k===1?-.031:-.008)
    strip(navy,k,k===1?-.031:-.04,k,k===1?-.04:-.031)
    strip(snow,k*.658-.032,.001,k*.658+.032,.001)
  }
  for(const k of sides){
    const z=k===1?1.11:-.441
    const levels=k===1?[0,-.04]:[-.04,0]
    patch(navy,levels.map(y=>[path(z,-1,y),path(z,1,y)]))
  }
  for(const z of [-.34,.42,.535,.65]){
    patch(z===.535?sun:snow,[0,.047].map(d=>[-.9,0,.9].map(x=>path(z+d-.074*Math.abs(x),x,.002))))
  }
  for(const k of sides){
    m.drum(bronze,[k*.061,-.002,.075],.016,.015,.022,flat,9)
    m.ball(straw,[k*.061,.009,.075],[.013,.005,.013])
  }
}

function pole(m:Clay,tint:string){
  m.drum(snow,[0,-.311,0],.021,.016,.519,flat,10)
  m.drum(navy,[0,-.578,0],.021,.012,.122,flat,10)
  for(const h of [-.205,-.278,-.351])m.drum(tint,[0,h,0],.023,.022,.039,flat,10)
  m.drum(navy,[0,.004,0],.033,.026,.204,flat,12)
  m.ball(tint,[0,.108,0],[.047,.033,.047])
  m.drum(gold,[0,.087,0],.043,.032,.028,flat,12)
  m.ring(tint,[0,-.514,0],.089,.017)
  m.drum(sun,[0,-.514,0],.032,.052,.051,flat,10)
  for(let i=0;i<3;i++){
    m.block(sun,[0,-.514,0],[.173,.015,.017],.004,[0,i*Math.PI/3,0])
  }
}

export const skiPair:Builder=root=>{
  const pair=sides.map(k=>{
    const ski=make(root,m=>runner(m,k===1?red:blue))
    ski.name='Runner '+k
    const hinge=make(root,m=>{
      m.drum(bronze,[0,0,0],.079,.087,1,flat,16)
      m.drum(gold,[0,-.285,0],.087,.09,.198,flat,16)
    })
    hinge.name='Binding '+k
    const stick=make(root,m=>pole(m,k===1?red:blue))
    stick.name='Pole '+k
    return {k,ski,hinge,stick}
  })
  return c=>{
    const {s,t}=c
    const full=skiTime(t),cross=crossTips(t),split=splits(t)
    const scrape=beat(t,.207,.302,.315,.397)
    const clear=beat(t,.283,.354,.522,.588)
    for(const {k,ski,hinge,stick} of pair){
      // Release the lower binding a little farther as the upturned
      // toes pass one another. Then pitch both tips over the next file.
      const low=k===s
      const unlatch=low ? .102*clear+.087*accent(t,.495,.517,.545) : 0
      const x=k*(.179+.065*split),y=-.013-unlatch-.086*split
      reveal(ski,full)
      ski.scale.z=.568+.432*full
      ski.rotation.set(-.374*split*full,k*(-.012-.675*cross+.739*split)+s*.279*scrape,0,'YXZ')
      ski.position.set(x,y,0)
      ski.translateZ(.227*split*full)
      reveal(hinge,full)
      hinge.scale.y=-y+.048*full
      hinge.position.set(x,y*.5-.009*full,0)
      reveal(stick,beat(t,.224,.288,.624,.693))
      c.grip(stick,k)
      stick.rotation.set(.776+(low?-.773:.555)*scrape+.181*cross-.804*split,0,
        k*(.613+.171*cross+.685*split),'ZXY')
    }
  }
}

function snare(m:Clay){
  const r=.267
  m.drum(red,[0,0,0],r,r,.278,flat,40)
  for(const k of sides){
    m.drum(navy,[0,.131*k,0],.285,.285,.053,flat,40)
    m.ring(sun,[0,.157*k,0],.273,.014,undefined,38)
    m.ring(gold,[0,.107*k,0],.277,.009,undefined,38)
    m.drum(silk,[0,.158*k,0],.26,.26,.013,flat,40)
    m.ring('#de9843',[0,.164*k,0],.234,.004,undefined,38)
  }
  const n=16
  for(let i=0;i<n;i++){
    const a=TAU*i/n,k=i%2?1:-1
    const at=(b:number,h:number,r=.28):Point=>[r*Math.sin(b),h,r*Math.cos(b)]
    m.tube(snow,[at(a,.108*k),at(a+Math.PI/n,-.004*k),at(a+TAU/n,-.108*k)],.011,6,4,false)
    m.ball(sun,at(a,.126*k,.286),.019)
    m.block('#832141',at(a,.076*k,.281),[.045,.06,.019],.006,[0,a,0])
    m.ball(gold,at(a,.073*k,.294),.009)
  }
  for(const k of sides){
    m.ball(bronze,[k*.204,.086,-.182],.044)
    m.ball(sun,[k*.204,.091,-.187],.038)
  }
}

function mallet(m:Clay){
  m.lathe('#f69b32',[[0,-.13],[.035,-.122],[.029,-.097],[.025,.016],[.024,.107],[.016,.409],[0,.426]])
  m.drum(navy,[0,-.006,0],.028,.03,.173,flat,12)
  m.ring(gold,[0,.085,0],.026,.007)
  m.ring(gold,[0,-.08,0],.029,.007)
  m.drum(sun,[0,.384,0],.045,.018,.056,flat,12)
  m.ball(red,[0,.432,0],.061)
  m.ring(straw,[0,.432,0],.059,.008)
}

export const paradeDrum:Builder=root=>{
  const drum=make(root,snare)
  const snareWire=make(drum,m=>{
    for(let i=-3;i<=3;i++){
      m.drum(bronze,[0,-.173,i*.009],.0034,.0034,.528,[0,0,Math.PI*.5],6)
    }
    for(const k of sides){
      m.block(gold,[k*.261,-.169,0],[.046,.028,.086],.009)
      m.ball(navy,[k*.261,-.178,0],[.014,.012,.014])
    }
  })
  snareWire.name='Snare wires'
  drum.name='Drum'
  const pair=sides.map(k=>{
    const stick=make(root,mallet)
    stick.name='Mallet '+k
    const strap=make(root,m=>m.drum(navy,[0,.5,0],.024,.021,1,flat,10))
    strap.name='Harness '+k
    return {k,stick,strap}
  })
  const direction=new Vector3(),lift=new Vector3(),normal=new Vector3(),rim=new Vector3(),spin=new Quaternion()
  return (c,actor)=>{
    const {t,s}=c
    const full=drumTime(t),salute=upArms(t)
    const jab=accent(t,.632,.684,.741)
    const slap=recoil(t)
    const photo=actor.head.children.some(o=>o instanceof Cameo)
    const out=c.plush ? (photo ? .834 : .752) : c.human ? .512 : .616
    const strike=stickStrike(t,true)**4+stickStrike(t,false)**4
    reveal(drum,full)
    // The snare rotates on its slings. The wires face the audience
    // when the last beat bounces the drum back into the salute.
    drum.rotation.x=.175+.046*strike-1.969*slap
    // Carry the drum high on takeoff above the packed back rank.
    const hoist=.076*beat(t,.26,.284,.305,.365)
    drum.position.set(0,.194+hoist-.016*strike+.633*slap,
      .424+.22*full+.136*Math.sin(slap*Math.PI)+(out-.644)*slap)
    normal.copy(up).applyQuaternion(drum.quaternion)
    for(const {k,stick,strap} of pair){
      reveal(strap,full)
      strap.position.set(k*.204,.091,-.187).multiplyScalar(full).applyQuaternion(drum.quaternion).add(drum.position)
      direction.set(k*.168,c.human?.334:.215,.155).sub(strap.position)
      strap.scale.y=direction.length()
      strap.quaternion.setFromUnitVectors(up,direction.normalize())
      const down=stickStrike(t,k===s)
      reveal(stick,full)
      c.grip(stick,k)
      // Intersect a fixed-length mallet with the plane of the skin
      // offset by the radius of its felt ball. Swing up from this mark.
      rim.set(k*.1,.2255,.003).applyQuaternion(drum.quaternion).add(drum.position)
      direction.subVectors(rim,stick.position)
      const rise=direction.dot(normal)
      direction.addScaledVector(normal,-rise).setLength(Math.sqrt(Math.max(0,.432**2-rise**2)))
      direction.addScaledVector(normal,rise).normalize()
      stick.quaternion.setFromUnitVectors(up,direction)
      lift.set(.136*k,.825,.537).normalize()
      spin.setFromUnitVectors(up,lift)
      stick.quaternion.slerp(spin,(1-down)*.801)
      lift.set(k*(.491+.389*jab),.912-.2*jab,.128).normalize()
      spin.setFromUnitVectors(up,lift)
      stick.quaternion.slerp(spin,salute)
    }
  }
}
