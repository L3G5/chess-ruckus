import { CatmullRomCurve3, Color, ExtrudeGeometry, Path, Shape, SphereGeometry, Vector3 } from 'three'
import { tau, type Clay, type Point } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp } from '../choreography/motion'
import { make, reveal, sides } from '../props/frame'
import type { Build } from './index'

const snow='#fffefa',ice='#a1dffa',royal='#126aa0',scarlet='#e12436'
const navy='#142443'
function packed(m:Clay,r:number){
  // A hand-rolled outline and a cold underside, visible against ivory.
  const ball=new SphereGeometry(r,28,19)
  const p=ball.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const k=1+.027*Math.sin(7*(x-z)/r)*Math.cos(8*y/r)+.014*Math.sin(13*(x+z+y)/r)
    p.setXYZ(i,x*k,y*k,z*k)
  }
  ball.computeVertexNormals()
  m.stamp(ball,snow)
  ball.dispose()
  for(let i=0;i<18;i++){
    const y=(i-8)*.09, h=Math.sqrt(1-y*y)*.975, angle=i*2.4
    m.ball(i%4===0?ice:snow,[r*h*Math.sin(angle),y*r,r*h*Math.cos(angle)],r*(.036+.012*(i%3)))
  }
}

export const snowball:Build=root=>{
  const balls=[.108,.342].map((radius,i)=>{
    const ball=make(root,m=>packed(m,radius),'matte')
    ball.name=i?'Last snow of the winter':'White flag'
    const {position,color}=ball.geometry.attributes
    const shade=new Color('#579fdb'),c=new Color()
    for(let j=0;j<position.count;j++){
      const k=1-ramp(position.getY(j)/radius,-.94,.05)
      c.fromBufferAttribute(color,j).lerp(shade,.94*k)
      color.setXYZ(j,c.r,c.g,c.b)
    }
    return ball
  })
  const [small,big]=balls
  const dir=new Vector3()
  function clearHead(center:Vector3,head:Vector3,gap:number){
    dir.subVectors(center,head)
    if(dir.lengthSq()<gap*gap)center.copy(head).add(dir.setLength(gap))
  }
  return (t,a,b)=>{
    const pack=accent(t,.135,.18,.232)+accent(t,.261,.29,.324)
    const snow=beat(t,.052,.161,.889,.953)
    const brace=ramp(t,.54,.646)
    small.position.copy(a.wrist)
    small.position.y+=.128-.025*pack
    small.position.z+=.023+.021*brace
    small.position.applyMatrix4(a.root.matrix)
    clearHead(small.position,a.head,((a.plush?.228:.174)+.106*snow)*a.size)
    small.rotation.set(1.32*pack+.45*brace,a.yaw-.52*brace,a.s*.42*pack,'YXZ')
    reveal(small,a.size*snow*(1+.07*pack))
    small.scale.y*=1-.21*pack

    const heave=phase(t,.397,.535),bob=accent(t,.496,.535,.613)
    const gather=beat(t,.275,.423,.876,.919)
    big.position.copy(b.middle)
    big.position.y+=.237*gather+.026*bob
    big.position.z+=.036*gather+.052*arc(heave)
    big.position.applyMatrix4(b.root.matrix)
    clearHead(big.position,b.head,((b.plush?.245:.212)+.342*gather)*b.size)
    big.position.y=Math.max(big.position.y,b.floor+.36*b.size*gather)
    big.rotation.set(-.67+.69*heave,b.yaw-.32*gather,b.roll*.54,'YXZ')
    // On a crowded file B scoops the last handful later, after clearing
    // the first pawn's face. A long diagonal has room for the full wind-up.
    const close=(a.foot.x-b.foot.x)*Math.sin(a.view)+(a.foot.z-b.foot.z)*Math.cos(a.view)
    const delay=.071*ramp(close,.666,.999)*(1-ramp(a.foot.distanceTo(b.foot),1.09,1.37))
    reveal(big,b.size*beat(t,.275+delay,.423+delay,.876,.919)*(1+.017*bob))
  }
}

function mitten(m:Clay,s:number){
  m.lathe(scarlet,[[0,-.089],[.092,-.078],[.108,-.031],[.109,.057],[.097,.103],
    [.064,.131],[.031,.14],[0,.144]],undefined,undefined,20,[1,1,.93])
  m.ball(scarlet,[-.098*s,.031,.044],[.052,.084,.049],[0,0,.48*s])
  m.drum(navy,[0,-.084,0],.101,.104,.085)
  for(let i=0;i<17;i++){
    const a=tau*i/17
    m.ball(royal,[.1*Math.sin(a),-.086,.1*Math.cos(a)],[.017,.046,.014],[0,a,0])
  }
  m.ring(snow,[0,-.057,0],.111,.012)
  m.ring(ice,[0,-.116,0],.108,.011)
  for(const side of sides){
    // A little stitched snowflake on each side of the mitten.
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3,x=.055*Math.sin(a),y=.055*Math.cos(a)
      m.tube(snow,[[x,.045+y,.094*side],[0,.045,.105*side],[-x,.045-y,.094*side]],.009,5,4)
    }
  }
}

// Track the entire elastic with one tube. Its slack runs up and out of
// sight behind the back, and each exposed span vibrates after a pluck.
function elastic(root:Parameters<Build>[0]){
  const knots=Array.from({length:9},()=>new Vector3())
  const curve=new CatmullRomCurve3(knots)
  const steps=36,ribs=6
  const rope=make(root,m=>m.tube('#ffc125',[[0,0,0],[0,1,0]],.019,ribs,steps,false))
  rope.name='Elastic'
  const g=rope.geometry,{position,normal}=g.attributes
  const p=new Vector3(),n=new Vector3(),binormal=new Vector3(),tangent=new Vector3()
  function stretch(tension:number){
    const radius=.019-.005*tension
    n.set(0,1,0)
    for(let i=0;i<=steps;i++){
      curve.getPoint(i/steps,p)
      curve.getTangent(i/steps,tangent)
      if(!i&&Math.abs(n.dot(tangent))>.95)n.set(0,0,1)
      binormal.crossVectors(tangent,n).normalize()
      n.crossVectors(binormal,tangent).normalize()
      for(let j=0;j<=ribs;j++){
        const a=tau*j/ribs, k=i*(ribs+1)+j, x=-Math.cos(a), y=Math.sin(a)
        const nx=x*n.x+y*binormal.x,ny=x*n.y+y*binormal.y,nz=x*n.z+y*binormal.z
        position.setXYZ(k,p.x+nx*radius,p.y+ny*radius,p.z+nz*radius)
        normal.setXYZ(k,nx,ny,nz)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
    g.computeBoundingSphere()
    g.computeBoundingBox()
  }
  return {rope,knots,stretch}
}

export const string:Build=root=>{
  const {rope,knots,stretch}=elastic(root)
  const pair=sides.map(s=>{
    const glove=make(root,m=>mitten(m,s),'matte')
    glove.name=s===1?'Right mitten':'Left mitten'
    return {s,glove}
  })
  return (t,a)=>{
    a.wear(root)
    const show=beat(t,.03,.112,.88,.952)
    const tight=beat(t,.206,.28,.301,.362)+beat(t,.419,.5,.524,.571)+ramp(t,.583,.656)
    const pluck=(from:number)=>Math.sin(146*(t-from))*beat(t,from,from+.014,from+.014,from+.106)
    const snap=pluck(.28)+pluck(.5)+pluck(.66)
    knots[4].set(0,.311+.008*snap,-.246)
    for(const {glove,s} of pair){
      const hand=s===1?a.pose.right:a.pose.left
      const end=s===1?8:0
      glove.position.copy(s===1?a.rightHand:a.leftHand)
      glove.position.z+=.049*accent(t,.629,.661,.692)
      glove.rotation.set(.16,-s*.3,hand.roll,'YXZ')
      reveal(glove,show*(a.human?1.16:1.07)*Math.max(.48,hand.scale))
      knots[end].set(0,-.097*glove.scale.y,0).applyQuaternion(glove.quaternion).add(glove.position)
      knots[4+s].set(.223*s,.312,-.188)
      knots[4+2*s].set((.337+.032*(1-tight))*s,.293+.038*tight,-.049)
      const slack=knots[4+3*s].lerpVectors(knots[4+2*s],knots[end],.54)
      slack.y=Math.max(.081,slack.y-.135*(1-tight)+.047*snap)
      slack.x+=s*(.048+.044*(1-tight))
    }
    rope.visible=show>.47
    stretch(tight)
  }
}

function goalie(m:Clay){
  const shell=new Shape()
  shell.moveTo(0,.207)
  shell.bezierCurveTo(.158,.207,.245,.127,.235,.008)
  shell.bezierCurveTo(.224,-.102,.131,-.226,.076,-.241)
  shell.quadraticCurveTo(0,-.261,-.076,-.241)
  shell.bezierCurveTo(-.131,-.226,-.224,-.102,-.235,.008)
  shell.bezierCurveTo(-.245,.127,-.158,.207,0,.207)
  const curve=(x:number,y:number)=>-1.55*x*x-1.22*y*y
  for(const s of sides){
    const eye=new Path()
    eye.absellipse(.097*s,.008,.078,.063,0,tau,false,.12*s)
    shell.holes.push(eye)
  }
  const mask=new ExtrudeGeometry(shell,{depth:.018,steps:1,curveSegments:12,
    bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2})
  // Bend the shell round both cheeks, including the lips of the openings.
  const p=mask.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+curve(p.getX(i),p.getY(i)))
  mask.computeVertexNormals()
  m.stamp(mask,snow)
  mask.dispose()
  const line=(tint:string,points:Point[],width:number)=>m.tube(tint,points.map(
    ([x,y,z])=>[x,y,z+curve(x,y)]),width,7,points.length*2)
  for(const s of sides){
    const socket:Point[]=[]
    for(let i=0;i<=24;i++){
      const x=.082*Math.cos(i*tau/24)
      socket.push([s*(.097+x),.009+.066*Math.sin(i*tau/24)+.113*x,.019])
    }
    line(navy,socket,.014)
    line(scarlet,[[s*.119,.16,.031],[s*.048,.119,.031],[0,.096,.032]],.018)
    line(royal,[[s*.217,-.055,.025],[s*.181,-.093,.026],[s*.145,-.157,.026]],.021)
    line(navy,[[s*.201,-.09,.026],[s*.168,-.135,.025],[s*.101,-.216,.026]],.009)
    for(const [x,y] of [[.042,-.091],[.1,-.088],[.036,-.148],[.088,-.141],[.032,-.198]]){
      m.ball(navy,[s*x,y,.03+curve(x,y)],[.018,.019,.01],[.24,3*x*s,0])
    }
    m.ball(royal,[s*.208,.041,-.022],.021)
    m.tube(navy,[[s*.198,.041,-.023],[s*.256,.047,-.155],[s*.266,.035,-.298],
      [s*.146,.022,-.486],[0,.019,-.513]],.029)
  }
  m.tube(royal,[[-.105,-.213,-.045],[0,-.24,-.048],[.105,-.213,-.045]],.018)
  m.ball(snow,[0,-.06,.025],[.033,.067,.038])
}

export const keeper:Build=root=>{
  const mask=make(root,goalie)
  mask.name='Goalie mask'
  return (t,_,b)=>{
    b.wear(root)
    const raised=1-ramp(t,.337,.4)
    const click=accent(t,.384,.401,.448)
    const knock=accent(t,.605,.63,.674)+accent(t,.724,.75,.785)
    reveal(mask,beat(t,.132,.235,.885,.955)*(b.plush?1.10:b.human?.87:.93))
    mask.quaternion.copy(b.look)
    mask.position.set(0,.006-.015*click+.351*raised,b.cheek+.011-.016*knock-.065*raised)
      .applyQuaternion(b.look).add(b.eyes)
    mask.rotateX(-.737*raised+.095*click-.061*knock)
    mask.rotateZ(.041*b.s*knock)
  }
}
