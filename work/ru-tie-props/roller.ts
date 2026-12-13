import { BufferGeometry, Color, Float32BufferAttribute, type Group, Vector3 } from 'three'
import { part } from '../../src/art/sculpt'
import { boardY } from '../../src/art/table'
import { beat, ramp } from '../choreography/motion'
import { face, flat, gold, ink, make, reveal, sides } from '../props/frame'
import { shaft } from '../ru-props/helpers'
import type { Routine } from '../ru-ensemble-props/marks'
import { right } from './hands'

const first=-.569, span=1.524, radius=.398, nap=.066
const steps=72

/** Build the two strips once. Each frame exposes only the arc the roller
 * has reached. Their slightly different wet edges remain visible together. */
function coat(root:Group,second:boolean) {
  const xyz:number[]=[],indices:number[]=[],colors:number[]=[]
  const palette=(second?
    ['#0b5971','#008190','#2beedd','#e6fffe','#05e3dc','#16eede','#057ed1']:
    ['#124872','#0077dc','#00c7fd','#a2f8ff','#00c7fd','#05c8ff','#067cd2']).map(c=>new Color(c))
  const n=palette.length
  for(let i=0;i<=steps;i++) {
    const u=i/steps,v=first+span*u
    const y=.004+.005*Number(second)
    const lip=.485+.005*Math.sin(32*v)+.004*Math.sin(61*v)
    const bright=.437+.008*Math.sin(17*v)
    const w=.006*ramp(Math.sin(26*v),-.03,.9)
    const rings=[.307,.347,.412,bright-w,bright+w,lip-.005,lip]
    for(let j=0;j<n;j++) {
      const r=rings[j]-(second?.007:0)
      xyz.push(r*Math.sin(v),j===n-1?.001:y,r*Math.cos(v))
      palette[j].toArray(colors,colors.length)
      if(i&&j) {
        const k=n*i+j
        indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
      }
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const strip=part(g,undefined,false)
  root.add(strip)
  strip.name=second?'Wet overcoat':'Wet paint'
  return strip
}

/** The spindle lies along the radius of the king's base. The section
 * outside the brush is rigid, the handle follows his articulated wrist. */
export function roller(root:Group):Routine {
  const under=coat(root,false),over=coat(root,true)
  const brush=make(root,m=>{
    m.drum('#09ddec',[0,0,0],nap,nap,.147,face,18)
    for(const s of sides) {
      m.drum('#037dbe',[0,0,.071*s],.061,.061,.008,face,18)
      m.drum('#ffe998',[0,0,.076*s],.036,.036,.007,face,14)
      m.ring('#64fffd',[0,0,.043*s],nap-.002,.005,flat,18)
    }
    m.ball('#acffff',[.031,.054,.005],[.009,.007,.046],[0,0,-.555])
    m.ball('#65fffd',[-.043,-.037,-.012],[.014,.01,.034])
  })
  brush.name='Paint roller'
  const bracket=make(root,m=>{
    m.tube(ink,[[0,0,.065],[0,0,.083],[0,.061,.083],[0,.084,.076],[0,.099,.023],[0,.108,0]],.012,7,15)
    m.tube('#ffc546',[[0,0,.072],[0,0,.084],[0,.061,.084],[0,.084,.077],[0,.099,.024],[0,.108,0]],.009,6,15)
    m.ball(gold,[0,0,.083],.012)
    m.ball(ink,[0,.108,0],.015)
  })
  bracket.name='Spindle'
  const handle=make(root,m=>{
    m.drum('#6e3040',[0,-.19,0],.014,.012,.619,undefined,10)
    m.drum('#ff4519',[0,.234,0],.027,.023,.66,undefined,12)
    m.drum('#ffd035',[0,-.096,0],.028,.028,.068,undefined,12)
    m.drum('#9c2636',[0,.534,0],.029,.029,.093,undefined,12)
  })
  handle.name='Roller grip'
  const perStep=under.geometry.index!.count/steps
  const from=new Vector3(),to=new Vector3(),dir=new Vector3()
  return (a,_b,t)=>{
    const show=beat(t,.012,.084,.878,.982)
    const forward=ramp(t,.074,.18),again=ramp(t,.533,.72)
    const sweep=forward-ramp(t,.215,.361)+again
    const turn=first+span*sweep
    for(const paint of [under,over]) {
      const reach=paint===under?forward:again
      paint.position.set(a.foot.x,boardY,a.foot.z)
      paint.visible=reach>0&&show>.005
      paint.geometry.setDrawRange(0,perStep*Math.round(steps*reach*show))
    }
    reveal(brush,show)
    brush.position.set(a.foot.x+radius*Math.sin(turn),boardY+.009+nap*show,a.foot.z+radius*Math.cos(turn))
    brush.rotation.set(0,turn,-span*sweep*radius/nap,'YXZ')
    reveal(bracket,show)
    bracket.position.copy(brush.position)
    bracket.rotation.y=turn
    from.copy(brush.position)
    from.y+=.108*show
    to.copy(right(a))
    to.z+=.032
    shaft(handle,from,to,dir,show)
  }
}
