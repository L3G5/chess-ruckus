import {ExtrudeGeometry,Shape,Vector3} from 'three'
import {accent,beat,opposite} from '../choreography/motion'
import {face,gold,make,reveal,ruby,silk,type Builder} from '../props/frame'
import {along,assembly} from '../ru-props/helpers'
import {stationery} from './wardrobe'
import {seal,snap,tug} from './walks'

const width=.141
const count=6

// The outer lobes meet at the folds. Each heart has two sides so it
// still reads from the other end of the board as the paper closes.
function cutout(){
  const paper=new Shape()
  paper.moveTo(0,.038)
  paper.bezierCurveTo(-.034,.095,-width/2,.063,-width/2,.019)
  paper.bezierCurveTo(-width/2,-.015,-.02,-.047,0,-.079)
  paper.bezierCurveTo(.02,-.047,width/2,-.015,width/2,.019)
  paper.bezierCurveTo(width/2,.063,.034,.095,0,.038)
  return new ExtrudeGeometry(paper,{depth:.004,bevelEnabled:false,curveSegments:8})
}

export const postbag:Builder=root=>{
  const chain=assembly(root,'Chain of hearts')
  const mail=stationery(chain)
  const paper=cutout()
  const links=Array.from({length:count},(_,i)=>{
    const heart=make(chain,m=>{
      m.stamp(paper,'#ffd089',[0,-.018,-.004],[1,1,2])
      m.stamp(paper,i%2?'#f93967':'#c20e32',[0,-.018,-.005],[.898,.883,2.5])
      m.ball(silk,[-.031,.019,.006],[.009,.015,.002],[0,0,-.598])
    },'matte')
    heart.name='Valentine '+(i+1)
    return heart
  })
  paper.dispose()
  const tab=make(chain,m=>{
    m.block(ruby,[0,0,0],[.059,.124,.025],.01)
    m.drum(gold,[0,0,.018],.027,.027,.018,face,16)
    m.ball(ruby,[0,0,.028],.014)
    m.drum('#b93241',[0,0,-.026],.019,.019,.051,face,12)
  })
  tab.name='Pull tab'
  const a=new Vector3(),b=new Vector3(),axis=new Vector3()
  return c=>{
    const {t,s}=c
    const amount=beat(t,.084,.168,.856,.933)
    chain.visible=amount>.005
    if(!chain.visible)return
    c.palm(opposite(s),0,.021,a)
    c.palm(s,0,.021,b)
    a.z+=c.human?.067:c.plush?.096:.082
    b.z+=c.human?.071:c.plush?.107:.092
    chain.position.copy(a)
    axis.subVectors(b,a).multiplyScalar(s)
    const span=axis.length()*amount
    chain.quaternion.setFromUnitVectors(along,axis.normalize())
    chain.rotateX(-.293-.117*tug(t)-.129*accent(t,.671,snap,.799)+.15*accent(t,.171,seal,.269))
    mail.position.set(0,0,0)
    tab.position.set(s*span,0,0)
    reveal(tab,amount)
    reveal(mail,amount)
    // Solve the accordion against the live palm span. No history needed
    // for the reply to fold up exactly the same way when seeking back.
    const start=.148*amount
    const step=(span-start)/count
    const depth=Math.sqrt(Math.max(0,(width*amount)**2-step*step))
    for(const [i,heart] of links.entries()){
      const mountain=(i%2===0?-s:s)
      heart.position.set(s*(start+step*(i+.5)),0,depth*.5)
      heart.rotation.y=mountain*Math.atan2(depth,step)
      reveal(heart,amount)
      heart.scale.x=Math.hypot(step,depth)/width
    }
  }
}
