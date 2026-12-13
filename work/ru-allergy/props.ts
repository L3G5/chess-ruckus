import {Group,Matrix4,Vector3} from 'three'
import {accent,arc,beat,opposite,ramp} from '../choreography/motion'
import {make,reveal,sides,type PropFrame,type Props} from '../props/frame'
import {bloom,stem,blade,stalk} from './rose'
import {wind} from './wind'
import {present,hold,tumble,sneeze,inverted,caught,land,warning,duck} from './index'

// One rigid stem changes hands. The bloom can nod on its neck while
// both leaves reach up independently. The grip always stays put.
class Rose extends Group{
  readonly stem=make(this,stem,'matte')
  readonly neck=make(this.stem,stalk,'matte')
  readonly head=make(this.neck,bloom,'matte')
  readonly leaves=sides.map(()=>make(this.neck,blade,'matte'))
  private readonly point=new Vector3()
  private readonly anchor=new Vector3()
  private readonly grip=new Vector3()
  private readonly frame=new Matrix4()
  private heading=0
  constructor(){
    super()
    this.name='Royal rose'
    this.stem.name='Rose stem'
    this.neck.name='Rose stalk'
    this.head.name='Rose bloom'
    this.neck.position.y=.155
    this.head.position.y=.233
    this.leaves.forEach((leaf,i)=>{
      leaf.name='Rose leaf'
      leaf.position.set(0,.024+.018*i,.001)
    })
    this.matrixAutoUpdate=false
  }

  follow(b:PropFrame,heading:number){
    this.heading=heading
    this.palm(b,this.point)
    if(b.t>=caught)this.pose(b)
    else this.visible=false
  }
  private palm(c:PropFrame,out:Vector3){
    c.palm(opposite(c.s),c.human?.057:.069,.029,out).applyMatrix4(c.root.matrix)
  }
  transfer(b:PropFrame,q:PropFrame){
    const {t}=b
    if(t>=caught)return
    const loose=ramp(t,.508,.526)
    const reach=ramp(t,.66,caught)
    this.palm(q,this.grip)
    this.frame.makeRotationY(this.heading).setPosition(q.foot.x,q.floor,q.foot.z)
    // Cancel the Queen's step toward the bishop during the flip.
    // Only a small vertical bob remains between release and catch.
    const z=-.671+.014*loose+tumble(t).forward
    this.anchor.set(.027*b.s,.383+.057*arc(t,sneeze,caught),z).applyMatrix4(this.frame)
    this.grip.lerp(this.anchor,loose)
    this.point.lerp(this.grip,1-reach)
    this.pose(b)
  }
  private pose(b:PropFrame){
    const {s,t}=b
    this.visible=true
    this.frame.makeRotationY(this.heading+s*Math.PI/2).setPosition(this.point)
    this.matrix.copy(b.root.matrix).invert().multiply(this.frame)
    this.matrixWorldNeedsUpdate=true
    const show=accent(t,.084,present,.288)
    const lift=accent(t,.301,hold,.45)
    const bend=accent(t,sneeze,.558,inverted)
    const wobble=accent(t,.563,.616,.669)
    const scare=beat(t,warning,duck,.92,.976)
    const inhale=accent(t,land,warning,duck)
    reveal(this.stem,beat(t,.103,.143,.937,.972))
    reveal(this.neck,beat(t,.138,.178,.905,.94))
    this.stem.rotation.z=s*(-.206-.064*show+.199*lift+.097*bend-.106*inhale+.243*ramp(t,.61,.677))
    this.neck.rotation.z=s*(.063*show+.26*bend-.178*wobble+1.886*scare)
    this.head.rotation.set(.632+.116*show-.153*lift+.237*wobble+.163*scare,0,-s*.268*scare,'ZXY')
    this.head.scale.set(.824-.14*scare,.831-.079*scare,.824-.14*scare)
    this.leaves.forEach((leaf,i)=>{
      const sign=sides[i]
      leaf.rotation.set(0,-.388,sign*(.246+.033*i+.274*bend-.119*wobble+.977*scare))
      leaf.scale.set(sign*.774,.887,1)
    })
  }
}

export const allergyProps:Props={
  lead:root=>{
    const rose=new Rose()
    const gust=wind(root)
    root.add(rose)
    return (c,actor)=>{
      rose.follow(c,actor.root.rotation.y)
      gust(c,actor)
    }
  },
  shared:()=> (bishop,queen)=>{
    const rose=bishop.root.getObjectByName('Royal rose') as Rose
    rose.transfer(bishop,queen)
  }
}
