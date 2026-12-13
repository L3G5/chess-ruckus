import { BufferGeometry, Color, Euler, ExtrudeGeometry, Float32BufferAttribute, Quaternion, Shape, Vector3 } from 'three'
import { details, part, type Clay } from '../../src/art/sculpt'
import { accent, beat, opposite, ramp, wave } from '../choreography/motion'
import { across, bronze, face, flat, gold, ink, make, reveal, silk, sides, straw, type Builder } from '../props/frame'

function instrument(m:Clay) {
  // The origin is at the fretting hand. A red face, a dark rib and a
  // narrow binding follow the same rounded triangular soundbox.
  const outline=new Shape()
  outline.moveTo(.368,-.024)
  outline.lineTo(.78,-.247)
  outline.quadraticCurveTo(.82,-.263,.82,-.225)
  outline.lineTo(.82,.225)
  outline.quadraticCurveTo(.82,.263,.78,.247)
  outline.lineTo(.368,.024)
  outline.closePath()
  const board=new ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:5})
  m.stamp(board,'#73162a',[0,0,-.081],[1,1,.087])
  m.stamp(board,gold,[0,0,.006],[1,1,.008])
  m.stamp(board,'#e41129',[.023,0,.014],[.966,.934,.009])
  board.dispose()
  const mahogany='#612237'
  m.block(mahogany,[.145,0,-.012],[.56,.074,.044],.013)
  m.block(ink,[.18,0,.017],[.53,.07,.02],.007)
  for(let i=0;i<12;i++)m.block(i%3?bronze:straw,[.436-.029*i-.00148*i*i,0,.028],[.006,.068,.006],.001)
  m.block(mahogany,[-.17,0,-.012],[.162,.096,.049],.021)
  m.block('#951725',[-.17,0,.008],[.151,.081,.021],.011)
  m.block(straw,[-.082,0,.027],[.017,.084,.028],.005)
  for(let i=0;i<3;i++){
    const x=-.127-i*.044,side=i===1?-1:1
    m.drum(gold,[x,side*.052,-.004],.009,.009,.045)
    m.ball(silk,[x,side*.085,-.004],[.022,.018,.013])
    m.ball(gold,[x,side*.017,.019],.011)
  }
  m.drum(ink,[.635,0,.024],.068,.068,.003,face)
  m.ring(gold,[.635,0,.026],.079,.007,flat)
  m.ring(ink,[.635,0,.026],.091,.004,flat)
  for(const d of sides){
    // Gilt leaf sprays in the two corners.
    m.tube(straw,[[.593,d*.126,.024],[.73,d*.119,.024],[.781,d*.178,.024]],.005)
    m.ball(gold,[.693,d*.149,.024],[.044,.013,.006],[0,0,.24*d])
    m.ball('#5a1126',[.765,d*.106,.024],[.019,.038,.006],[0,0,.41*d])
    m.ball(straw,[.766,d*.107,.029],.009)
  }
  m.block(ink,[.751,0,.035],[.021,.115,.026],.004)
  m.block(silk,[.751,0,.049],[.009,.116,.007],.003)
  for(const y of [-.02,0,.02]){
    m.drum(straw,[.336,y,.046],.0033,.0033,.83,across,6)
    m.tube(silk,[[.75,y,.048],[.788,y,.034],[.82,y,.023]],.003,6,3,false)
  }
}

export const balalaika:Builder=root=>{
  const lute=make(root,instrument)
  lute.name='Scarlet balalaika'
  const lock=new Vector3(),rot=new Quaternion(),angle=new Euler()
  return (c,actor)=>{
    const {t,s}=c
    const hold=beat(t,.083,.159,.896,.957)
    const still=ramp(t,.61,.677)
    const twang=accent(t,.228,.269,.334)+accent(t,.453,.489,.555)
    reveal(lute,hold)
    lute.scale.x*=s
    const torso=actor.head.parent!
    const profile=ramp(Math.abs(torso.rotation.y),.008,.772)
    lute.position.copy(c.palm(opposite(s)))
    lute.position.y+=c.human?-.024:.003
    lute.position.z+=c.human?.047:.036
    // Keep the neck in the fist through a diagonal lean. The case
    // follows the descent while the shoulders shudder behind it.
    rot.setFromEuler(angle.set(0,0,-torso.rotation.z))
    lock.set(-s*.314,.536,lute.position.z).applyQuaternion(rot)
    lute.position.lerp(lock,still)
    lute.quaternion.setFromEuler(angle.set(-torso.rotation.x*still,0,-torso.rotation.z,'ZXY'))
    angle.set(-.552+.384*profile,0,-s*(.218+.101*twang),'ZXY')
    lute.quaternion.multiply(rot.setFromEuler(angle))
  }
}

// Sew both faces into one indexed mesh. Store the two diagonals of each
// stitch so the corner in the hand stays put when the fabric fills.
function kerchief(){
  const indices:number[]=[],colors:number[]=[],stitches:number[]=[]
  const count=24
  function vertex(i:number,j:number,paint:string){
    const shade=new Color(paint)
    colors.push(shade.r,shade.g,shade.b)
    stitches.push((i+j)/(2*count),(i-j)/(2*count))
    return colors.length/3-1
  }
  function pattern(i:number,j:number){
    const rim=Math.min(i,j,count-i,count-j)
    if(rim<3)return ['#082657','#ffd465','#1246ac'][rim]
    const a=(i-12)/12,b=(j-12)/12
    const r=Math.sqrt(a*a+b*b),rose=Math.cos(8*Math.atan2(b,a))
    if(r<.18)return '#ff4c61'
    if(r<.28)return '#ffe882'
    if(r<.49+.134*rose)return '#fff5ca'
    if(r<.57+.125*rose)return '#0652af'
    return '#00aec7'
  }
  for(const side of sides){
    const quad=(a:number,b:number,c:number,d:number)=>{
      if(side===1)indices.push(a,b,c,b,d,c)
      else indices.push(a,c,b,c,d,b)
    }
    for(let i=0;i<=count;i++)for(let j=0;j<=count;j++){
      const ix=vertex(i,j,pattern(i,j))
      if(i*j)quad(ix-count-2,ix-count-1,ix-1,ix)
    }
    for(let k=1;k<count;k+=2)for(const edge of sides){
      const fringe=(u:number,v:number,tint:string)=>edge===1?vertex(u,v,tint):vertex(v,u,tint)
      const l=count+2.57+.53*Math.sin(1.55*k)
      quad(fringe(count,k-.32,gold),fringe(count,k+.32,gold),fringe(l,k-.45,silk),fringe(l,k+.45,silk))
    }
  }
  const geometry=new BufferGeometry()
  const points=new Float32BufferAttribute(new Float32Array(colors.length),3)
  geometry.setAttribute('position',points)
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const cloth=part(geometry,details)
  cloth.name='Dance scarf'
  return {cloth,points,stitches}
}

export const danceScarf:Builder=root=>{
  const {cloth,points,stitches}=kerchief()
  root.add(cloth)
  const knot=new Vector3()
  return c=>{
    const {t,s}=c
    const size=beat(t,.068,.166,.86,.951)
    reveal(cloth,size)
    if(!cloth.visible)return
    const catchIt=ramp(t,.60,.719)
    const foldDown=accent(t,.553,.64,.716)
    const rising=accent(t,.257,.341,.419)
    const pull=accent(t,.461,.564,.687)
    const open=beat(t,.26,.414,.56,.734)
    const flick=accent(t,.147,.222,.286)
    const high=ramp(t,.257,.382)
    const angle=2.31-.42*flick-3.13*high+1.013*ramp(t,.465,.655)
      -.37*catchIt+.219*wave(t,5.8)*catchIt
    const reach=.018+.099*open+.37*catchIt-.051*pull
    const width=.168+.192*open+.031*flick-.094*catchIt-.193*pull-.084*rising+.064*foldDown
    const length=.206+.266*open+.023*flick-.134*catchIt-.123*pull-.101*foldDown-.043*rising
    cloth.position.copy(c.palm(s,.029,.035))
    knot.copy(c.palm(opposite(s),.032,.041))
    cloth.position.lerp(knot,.5*catchIt)
    cloth.scale.x*=s
    for(let i=0;i<points.count;i++){
      const d=stitches[2*i],v=stitches[2*i+1]
      const tilt=angle+.205*d*wave(t*3.9-.39*d)
      const across=width*v
      const fold=(.022+.032*d)*Math.sin(v*16+9*d-14*t)*Math.min(1,d*4)
      const ripple=fold-.142*v+.042*v*catchIt
      points.setXYZ(i,d*reach+across,
        Math.cos(tilt)*d*length-Math.sin(tilt)*ripple-.274*v*catchIt*catchIt-.384*d*foldDown,
        Math.sin(tilt)*d*length+Math.cos(tilt)*ripple-.035*d*catchIt)
    }
    points.needsUpdate=true
    cloth.geometry.computeVertexNormals()
    cloth.geometry.computeBoundingBox()
    cloth.geometry.computeBoundingSphere()
  }
}
