import { Mesh,Vector3,Box3 } from 'three'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { ids,Cast,styles } from './rehearse'
import { StreetProps } from './index'
mockCanvas()
const group=new Cast(), props=new StreetProps()
const steps=Number(process.env.STEPS||100)
const pick=process.argv.slice(2)
const angles=(process.env.ANGLES||'90,-90').split(',').map(Number)
const elev=Number(process.env.ELEV||.348),cos=Math.cos(elev),sin=Math.sin(elev)
const spacing=Number(process.env.SPACING||1)
const camera=7.8,pivot=Number(process.env.PIVOT||.64)
class Peak{
  at=''
  value=0
  constructor(private low=false){
    if(low)this.value=Infinity
  }
  record(v:number,cue:string){
    if(this.low?v<this.value:v>this.value){this.value=v;this.at=cue}
  }
  num(){return this.value.toFixed(4).padStart(7)}
}
const a=new Vector3(),b=new Vector3(),q=new Vector3(),box=new Box3()
let frames=0
console.log('prop        floor   half-x  half-y  head0   head1   joints  facets  draws   floor at | height at | nearest A | nearest B | fitting at')
for(const id of ids){
  if(pick.length&&!pick.includes(id))continue
  const floor=new Peak(true),wide=new Peak(),high=new Peak(),da=new Peak(true),db=new Peak(true)
  const tris=new Peak(),calls=new Peak(),far=new Peak()
  for(const style of styles)for(const degrees of angles)for(const seed of [42,43]){
    for(let i=0;i<=steps;i++){
      const t=i/steps
      const {cast,poses,side}=group.take(id,t,style,seed,Math.PI*degrees/180,spacing,0,elev)
      props.update(id,t,cast,poses,style,0,side)
      props.root.updateMatrixWorld(true)
      a.setFromMatrixPosition(cast[0].head.matrixWorld)
      b.setFromMatrixPosition(cast[1].head.matrixWorld)
      let draws=0,n=0
      props.root.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const e=o.matrixWorld.elements
        const cue=[style.slice(0,3),degrees,t.toFixed(2),o.name].join(' ')
        if(!e.every(Number.isFinite))throw Error('Invalid matrix '+cue)
        const xyz=o.geometry.attributes.position.array
        let y0=Infinity,x1=0,y1=0,a0=Infinity,b0=Infinity
        const point=q.setFromMatrixPosition(cast[0].handAnchor(side).matrixWorld)
        let hand=Infinity
        const checkHand=(id==='bublik'&&o.parent?.name==='Bread monocle'&&t>.2&&t<.635)||
          (id==='snowball'&&o.name==='White flag'&&t>.168&&t<.877)
        for(let j=0;j<xyz.length;j+=3){
          const u=xyz[j],v=xyz[j+1],w=xyz[j+2]
          const x=e[0]*u+e[4]*v+e[8]*w+e[12]
          const y=e[1]*u+e[5]*v+e[9]*w+e[13]
          const z=e[2]*u+e[6]*v+e[10]*w+e[14]
          const depth=cos*z+(y-pivot)*sin,mag=camera/(camera-depth)
          y0=Math.min(y0,y)
          x1=Math.max(x1,Math.abs(x)*mag)
          y1=Math.max(y1,Math.abs(cos*(y-pivot)-sin*z)*mag)
          a0=Math.min(a0,(x-a.x)**2+(y-a.y)**2+(z-a.z)**2)
          b0=Math.min(b0,(x-b.x)**2+(y-b.y)**2+(z-b.z)**2)
          if(checkHand)hand=Math.min(hand,(x-point.x)**2+(y-point.y)**2+(z-point.z)**2)
        }
        if(o.morphTargetInfluences)y0=box.setFromObject(o,true).min.y
        if(![y0,x1,y1,a0,b0].every(Number.isFinite))throw Error('Invalid points '+cue)
        floor.record(y0,cue);wide.record(x1,cue);high.record(y1,cue)
        da.record(Math.sqrt(a0),cue);db.record(Math.sqrt(b0),cue)
        if(checkHand&&o.name!=='First bite')far.record(Math.sqrt(hand),cue)
        draws++
        n+=o.geometry.index.count/3
      })
      tris.record(n,style)
      calls.record(draws,style)
      if(draws)frames++
    }
  }
  console.log(id.padEnd(10),...[floor,wide,high,da,db,far].map(p=>p.num()),String(tris.value).padStart(7),
    String(calls.value).padStart(4),[floor,high,da,db,far].map(p=>p.at).join(' | '))
}
console.log(frames,'frames with props')
props.dispose()
group.dispose()
