import {
  BufferGeometry, Euler, Float32BufferAttribute, Group, Matrix4, Quaternion, Vector3,
} from 'three'
import { details, part, tau, Clay, type Point } from '../../src/art/sculpt'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { gold, ink, make, silk, sides, straw, type Builder } from '../props/frame'
import { footSweep } from './acting'

type Ring = [number,number,number,number]

/** An asymmetric last from heel to rounded toe. The shaft has a hollow
 * opening for the fist and the toe curls clear of the floor. */
function last(m:Clay,paint:string,rings:Ring[]) {
  const vertices:number[]=[],index:number[]=[]
  const count=28
  const point=(v:number)=>Math.sign(v)*Math.abs(v)**.805
  for(const [j,[y,left,right,depth]] of rings.entries()){
    for(let i=0;i<count;i++){
      const t=i*tau/count,x=Math.sin(t),z=Math.cos(t)

      vertices.push((right+left+(right-left)*point(x))*.5,y,depth*point(z))
      const a=j*count+i,b=j*count+(i+1)%count
      if(j)index.push(a-count,b-count,a,b-count,b,a)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  m.stamp(geo,paint,undefined,undefined,undefined,.286)
  geo.dispose()
}

function valenok(m:Clay) {
  last(m,'#342233',[
    [-.424,.049,.05,.001],[-.424,-.102,.241,.092],[-.413,-.123,.266,.11],
    [-.392,-.131,.276,.113],[-.318,-.126,.286,.12],[-.288,-.125,.283,.117],
    [-.263,-.12,.267,.112],[-.252,-.116,.243,.11],
  ])
  last(m,'#fdb854',[[-.279,-.126,.281,.117],[-.257,-.121,.263,.114]])
  last(m,'#dc2634',[
    [-.361,-.121,.271,.111],[-.309,-.123,.277,.115],[-.276,-.12,.267,.111],
    [-.246,-.117,.229,.107],[-.234,-.113,.159,.1],[-.212,-.107,.128,.095],
    [-.178,-.106,.103,.099],[-.125,-.109,.103,.103],[-.072,-.113,.106,.107],
    [.04,-.121,.122,.116],[.06,-.112,.116,.11],
  ])
  last(m,'#941935',[[.055,-.114,.114,.113],[.078,-.117,.117,.113],
    [.086,-.106,.106,.104],[.026,-.091,.091,.093],[.024,0,0,0]])
  last(m,silk,[[.031,-.12,.12,.117],[.039,-.137,.137,.131],
    [.072,-.139,.139,.133],[.092,-.125,.125,.127],[.092,-.108,.108,.105],
    [.081,-.102,.102,.101],[.033,-.095,.095,.095]])
  for(let i=0;i<20;i++) {
    const a=tau*i/20
    m.ball(i%2?'#fff3d2':'#ffe5b2',[.123*Math.sin(a),.059,.12*Math.cos(a)],
      [.025,.038+(i%3)*.003,.024])
  }
  last(m,'#912639',[[-.034,-.12,.114,.112],[.007,-.123,.12,.116]])
  last(m,straw,[[-.027,-.124,.119,.116],[-.014,-.125,.121,.119]])
  // A felt snowflake appliqué on both sides and a row of boot stitches.
  for(const side of sides){
    for(let i=0;i<6;i++){
      const a=i*tau/6
      m.ball(silk,[.042*Math.cos(a),-.125+.042*Math.sin(a),.101*side],
        [.032,.012,.01],[0,0,a])
    }
    m.ball(gold,[0,-.125,.105*side],.023)
    for(let j=0;j<7;j++){
      const x=-.062+j*.039
      m.ball(silk,[x,-.334,(.114-.95*(x-.075)**2)*side],[.012,.004,.005])
    }
  }
  for(let i=0;i<7;i++)m.block(ink,[i*.047-.067,-.424,0],[.031,.011,.153],.005)
}

export const feltBoot:Builder=root=>{
  const boot=make(root,valenok,'matte')
  boot.name='Valenok'
  boot.matrixAutoUpdate=false
  const board=new Matrix4(),rotation=new Quaternion(),e=new Euler()
  const yaw=new Quaternion(),up=new Vector3(0,1,0)
  const palm=new Vector3(),scale=new Vector3()
  return c=>{
    const {s,t}=c
    const size=beat(t,.036,.132,.831,.936)
    boot.visible=size>.005
    if(!boot.visible)return
    const toe=accent(t,.179,.256,.323),heel=accent(t,.392,.476,.546)
    const stamp=beat(t,.56,.658,.683,.76)
    const strut=accent(t,.478,.557,.658)
    const recoil=accent(t,.268,.365,.466)
    const tilt=.049-.185*toe+.197*heel+.152*strut+.218*recoil-.049*stamp
    const matrix=c.root.matrix
    palm.copy(c.palm(s)).applyMatrix4(matrix)
    const facing=c.facing??0
    const angle=Math.sin(Math.atan2(matrix.elements[8],matrix.elements[10])-facing)
    const align=ramp(Math.abs(angle),.117,.573)
    const show=footSweep(t)*(1-align)
    const facingToe=Math.sign(angle)*.846*align-s*(.731-.49*show)*(1-align)
    rotation.setFromEuler(e.set(-.686*show,facingToe,s*(tilt-.295*show),'XYZ'))
      .premultiply(yaw.setFromAxisAngle(up,facing))
    // Keep the rim on the hand. A little compression through the felt seats
    // the sole on the board at each of the three distinct footfalls.
    const lead=tilt<0?.241:.102
    const height=(palm.y-c.floor-.004-lead*.874*size*Math.abs(Math.sin(tilt)))/(.43*Math.cos(tilt))
    const contact=Math.max(toe,heel,stamp)
    const length=Math.min(height,.918*size+(height-.918*size)*contact)
    board.compose(palm,rotation,scale.set(size*.874*s,Math.max(.001,length),size*.76))
    boot.matrix.copy(matrix).invert().multiply(board)
    boot.matrixWorldNeedsUpdate=true
  }
}

/** Eight cut gores, stitched welts and a sliding runner share the same
 * three sets of vertices. The second face shows the lighter lining. */
function canopy(folded:boolean,inverted:boolean) {
  const m=new Clay()
  const radius=folded?.062:inverted?.427:.47
  const bend=folded?-.538:inverted?.309:-.285
  const runner=folded?-.716:inverted?-.092:-.336
  const rings=7,slices=6
  for(let k=0;k<8;k++){
    function pt(u:number,v:number,dy=0):Point{
      const a=(k+v)*tau/8
      const gap=Math.sin(Math.PI*v)
      const r=radius*u*(1-(folded?.239:.071)*gap*gap*u)
      const y=bend*u*(folded?1:.125+.875*u)+.034*u*u*gap
      return [r*Math.sin(a),y+dy,r*Math.cos(a)]
    }
    for(const side of sides){
      const vertices:number[]=[],index:number[]=[]
      for(let j=0;j<=rings;j++)for(let i=0;i<=slices;i++){
        vertices.push(...pt(j/rings,i/slices,.003*side))
        if(!i||!j)continue
        const a=j*(slices+1)+i, b=a-(slices+1)
        if(side===1)index.push(a,b,b-1,a,b-1,a-1)
        else index.push(a,b-1,b,a,a-1,b-1)
      }
      const geo=new BufferGeometry()
      geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
      geo.setIndex(index)
      geo.computeVertexNormals()
      const lining=k%2?'#1975ce':'#008cd5', cloth=k%2?'#1249c4':'#0081e9'
      m.stamp(geo,side===1?cloth:lining,undefined,undefined,undefined,.128)
      geo.dispose()
    }
    const rim=Array.from({length:7},(_,i)=>pt(1,i/6))
    const seam=Array.from({length:8},(_,j)=>pt(j/7,0,-.001))
    m.tube(straw,rim,.008,5,8,false)
    m.tube('#1c2b6d',seam,.009,5,8,false)
    m.tube(gold,[[0,runner,0],pt(.575,0,-.014)],.008,5,2,false)
    m.ball(gold,pt(1,0),.018)
    m.ball('#d69430',pt(.575,0,-.012),.015)
  }
  m.drum('#925830',[0,runner,0],.035,.028,.07,undefined,12)
  m.ring(straw,[0,runner+.022,0],.034,.008)
  return m.geometry()
}

function parasol(root:Group) {
  const g=canopy(false,false)
  const targets=[canopy(true,false),canopy(false,true)]
  for(const key of ['position','normal'] as const)g.morphAttributes[key]=targets.map(t=>t.attributes[key])
  for(const target of targets)target.dispose()
  g.computeBoundingSphere()
  const cloth=part(g,details)
  cloth.name='Silk'
  root.add(cloth)
  return cloth
}

export const royalUmbrella:Builder=root=>{
  const mount=new Group()
  mount.matrixAutoUpdate=false
  root.add(mount)
  const handle=make(mount,m=>{
    m.tube('#932c21',[[0,.109,0],[0,-.108,0],[-.023,-.169,0],[-.082,-.185,0],[-.128,-.157,0],[-.14,-.098,0]],.031,9,20)
    m.drum(gold,[0,.101,0],.034,.034,.046)
    m.ring(straw,[0,.126,0],.027,.007)
    m.ring('#efad42',[0,-.092,0],.033,.006)
    m.ball(gold,[-.14,-.103,0],.037)
    m.ball('#e02a36',[-.14,-.082,0],.024)
  },'metal')
  handle.name='Crook'
  handle.scale.x=.871
  const shaft=make(mount,m=>{
    m.drum('#3d3551',[0,.5,0],.016,.018,1,undefined,12)
    m.drum('#f1bc5b',[0,.317,0],.021,.022,.062,undefined,12)
    m.drum(gold,[0,.657,0],.017,.017,.633,undefined,12)
  },'metal')
  shaft.name='Stem'
  const tip=make(mount,m=>{
    m.lathe(gold,[[.018,-.047],[.044,-.026],[.045,.013],[.027,.036],[.014,.069],[0,.091]])
    m.ball('#ae1a34',[0,.077,0],.022)
    m.ring(straw,[0,.016,0],.042,.006)
  },'metal')
  tip.name='Ferrule'
  const fabric=parasol(mount)
  const board=new Matrix4(),scale=new Vector3(),palm=new Vector3()
  const axis=new Vector3(),up=new Vector3(0,1,0),rotation=new Quaternion(),yaw=new Quaternion()
  return c=>{
    const {t,s}=c
    const size=beat(t,.025,.154,.847,.949)
    mount.visible=size>.005
    if(!mount.visible)return
    const deploy=ramp(t,.117,.213)
    const turn=ramp(t,.427,.507)
    const tug=beat(t,.401,.566,.631,.748)
    const hide=beat(t,.612,.768,.858,.97)
    const shiver=beat(t,.301,.368,.492,.574)*wave(t,9.1)
    const ring=accent(t,.505,.537,.596)
    const facing=c.facing??0
    palm.copy(c.palm(s,.036,.018)).applyMatrix4(c.root.matrix)
    const m=c.root.matrix.elements
    const angle=Math.atan2(m[8],m[10])-facing
    handle.rotation.y=Math.PI+s*.47*Math.asin(Math.sin(angle))-.128*hide
    const reach=.137+.249*tug+.298*hide+.051*shiver
    const height=c.floor+1.813+.174*deploy-.42*turn-.036*hide+.068*ring
    axis.set(s*reach,height-palm.y,-.265-.161*tug-.203*hide)
    const span=axis.length()
    yaw.setFromAxisAngle(up,facing)
    rotation.setFromUnitVectors(up,axis.normalize()).premultiply(yaw)
    board.compose(palm,rotation,scale.set(size*s,size,size))
    mount.matrix.copy(c.root.matrix).invert().multiply(board)
    mount.matrixWorldNeedsUpdate=true
    shaft.scale.y=span
    tip.position.y=fabric.position.y=span
    fabric.morphTargetInfluences![0]=1-deploy
    fabric.morphTargetInfluences![1]=turn
    fabric.rotation.y=.34*tug+turn*.373+.041*shiver
    const wide=.042+.958*beat(t,.145,.197,.841,.889)
    fabric.scale.set((1+.047*ring)*wide,1+.185*ring,(1+.047*ring)*wide)
  }
}
