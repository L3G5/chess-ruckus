import {BufferGeometry,Color,ExtrudeGeometry,Float32BufferAttribute,Group,Shape} from 'three'
import {details,part} from '../../src/art/sculpt'
import {make,reveal,sides} from '../props/frame'
import {accent,arc,beat,phase,ramp} from '../choreography/motion'
import {extra,open,unroll} from './index'

const cream='#fff8d8',ink='#172247',sky='#172356',red='#ef1237',yellow='#ffe337'
export const halfHeight=.271

// Each patch of ink belongs to the same strip of paper as its backing.
// Split the columns along the roll so even the front page curls up.
function broadsheet(parent:Group){
  const width=.941
  const sheet:number[]=[],colors:number[]=[],indices:number[]=[]
  function print(color:string,x:number,y:number,z:number,w:number,h:number){
    const c=new Color(color)
    const n=Math.ceil(w*88)
    for(let i=0;i<=n;i++){
      const a=sheet.length/3
      for(const sign of sides){
        sheet.push(x-w/2+w*i/n,y+sign*h/2,z)
        colors.push(c.r,c.g,c.b)
      }
      if(i<n){
        if(z>0)indices.push(a,a+2,a+1,a+1,a+2,a+3)
        else indices.push(a,a+1,a+2,a+1,a+3,a+2)
      }
    }
  }
  for(const s of sides){
    print(cream,0,0,s*.003,width,2*halfHeight)
    print(red,0,.208,s*.005,width-.064,.064)
    print(ink,0,.157,s*.005,width-.063,.012)
    for(const i of sides){
      const x=i*.362
      print(ink,x,.107,s*.005,.135,.034)
      for(let j=0;j<8;j++){
        print(ink,x,.052-.038*j,s*.005,j%3?.125:.088,.015)
      }
    }
  }
  print(sky,0,-.046,.005,.54,.374)
  for(let j=0;j<8;j++){
    print(ink,0,.112-.046*j,-.005,j%3?.484:.418,.018)
  }
  print(red,0,-.048,-.007,width,.074)
  const geom=new BufferGeometry()
  const pos=new Float32BufferAttribute(new Float32Array(sheet.length),3)
  geom.setIndex(indices)
  geom.setAttribute('color',new Float32BufferAttribute(colors,3))
  geom.setAttribute('position',pos)
  const mesh=part(geom,details)
  mesh.name='Late edition'
  parent.add(mesh)
  let previous=-1
  return (flat:number)=>{
    if(flat===previous)return
    previous=flat
    const span=flat*width
    for(let j=0;j<sheet.length;j+=3){
      const x=sheet[j]+width/2,z=sheet[j+2]
      // The core moves to the right as the left palm pulls. The radius
      // decreases on each turn, leaving room for the previous layer.
      const curl=Math.max(0,x-span)
      const a=curl*(10+curl*3.8)
      const r=.095-.037*curl
      const u=Math.min(span,x)-span/2
      const dx=u+(r-z)*Math.sin(a)
      const bow=.094*flat**4*(dx/(width/2))**4
      pos.setXYZ(j/3,dx,sheet[j+1],.095*flat-(r-z)*Math.cos(a)-bow)
    }
    pos.needsUpdate=true
    geom.computeVertexNormals()
    geom.computeBoundingSphere()
    if(geom.boundingBox)geom.computeBoundingBox()
  }
}

// The moon, stars and the little printed rook have no lettering. The
// engraving on the front page repeats the launch a fraction of a beat late.
function picture(parent:Group){
  const arcShape=new Shape()
  arcShape.moveTo(.052,.119)
  arcShape.bezierCurveTo(-.164,.136,-.183,-.129,.024,-.109)
  arcShape.bezierCurveTo(.067,-.105,.091,-.08,.101,-.059)
  arcShape.bezierCurveTo(-.041,-.087,-.06,.082,.052,.119)
  const relief=new ExtrudeGeometry(arcShape,{depth:.006,bevelEnabled:false})
  const night=make(parent,m=>{
    m.stamp(relief,yellow,[-.132,.005,.012])
    for(const [x,y] of [[.193,.099],[-.178,-.171],[-.022,-.127],[.215,-.16],[-.004,.056]]){
      m.block(cream,[x,y,.018],[.039,.012,.007],.003)
      m.block(cream,[x,y,.018],[.012,.051,.007],.003)
    }
  },'matte')
  relief.dispose()
  night.name='Moonrise'
  const tower=make(parent,m=>{
    m.block(cream,[0,0,0],[.119,.144,.013],.003)
    m.block(cream,[0,.051,0],[.19,.057,.014],.003)
    for(const s of [-1,0,1]){
      m.block(cream,[s*.073,.097,0],[.044,.061,.014],.002)
    }
    m.block(cream,[0,-.081,0],[.183,.042,.014],.004)
    m.block(red,[0,.024,.011],[.128,.024,.009],.002)
    for(const s of sides)m.ball(ink,[s*.029,-.008,.013],[.012,.021,.005])
    m.ball('#f95724',[0,-.126,0],[.048,.058,.009])
    m.ball(yellow,[0,-.13,.01],[.019,.053,.007])
  },'matte')
  tower.name='Stop press'
  return (t:number)=>{
    const revealInk=ramp(t,open-.035,open)
    const kick=accent(t,.779,.822,extra)
    const jump=phase(t,.822,.93)
    reveal(night,revealInk)
    reveal(tower,revealInk*(1-ramp(t,.896,.927)))
    tower.position.set(.095+.096*jump,-.027-.035*kick+.336*jump*jump,.025+.029*jump)
    tower.scale.y*=1-.293*kick+.184*arc(jump)
    tower.rotation.z=-.21+.157*kick-.463*jump
  }
}

export function edition(parent:Group){
  const paper=new Group()
  paper.name='Delivery'
  parent.add(paper)
  const flatten=broadsheet(paper),draw=picture(paper)
  return (t:number)=>{
    const strength=beat(t,.154,.197,.898,.951)
    reveal(paper,strength)
    if(paper.visible){
      flatten(unroll(t))
      draw(t)
    }
    return paper
  }
}
