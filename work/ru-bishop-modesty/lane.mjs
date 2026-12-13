import { center,playAngle } from '/src/art/stage.ts'
import { path,entrance } from '/src/art/show.ts'
import { createPosition } from '/work/chess/fen.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue } from '/work/choreography/motion.ts'
import { sampleIdle } from '/work/choreography/reactions.ts'
import { Vector3 } from 'three'
import { limbs } from '../ru-rook-lift/check.mjs'

// Project each triangle on the direction of travel and height. The adjacent
// seats repeat every square, or every sqrt(2) squares for a diagonal. In every
// bin keep the deepest incursion from all 32 actors, each at three idle phases.
export function lane(stage,{styles,seat,actor,variants,seeds,scan,photo,file,packed,fixture}) {
  const [from,to]={diag:[0,63],back:[7,56],reverse:[63,0],backwards:[56,7],one:[5,12],short:[2,20],game:[5,26],long:[2,47]}[packed]
  const distance=center(from).distanceTo(center(to))
  const diagonal=!Number.isInteger(distance)
  const step=diagonal?Math.SQRT2:1
  const width=1/step
  const yaw=seat==='b'?Math.PI:0
  const along=center(to).sub(center(from)).normalize()
  const bins=70,height=bins*3,cap=bins*height
  const offsets=new Float32Array(2*cap)
  const labels=new Array(2*cap)
  // Limit the space along the diagonal at both ends of the travel.
  const capRadii=new Float32Array(height)
  const ends={}
  const board=createPosition().board
  const bishop=board[(actor==='w'?0:56)+(file==='c'?2:5)]
  const lead=bishop.id
  const results={}
  const v=new Vector3()
  let variantName,n=0,xs,ys,zs,stats,tag,threshold
  function triangles(mesh,origin,stationary,who) {
    if(!mesh.visible)return
    const vertices=mesh.geometry.attributes.position
    const count=vertices.count
    if(!xs||xs.length<count){xs=new Float32Array(count);ys=new Int32Array(count);zs=new Int32Array(count)}
    let reach=0
    for(let i=0;i<count;i++){
      v.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld).sub(origin)
      xs[i]=v.x*along.z-v.z*along.x
      ys[i]=Math.floor((v.y+.4)*bins)
      zs[i]=Math.floor((v.dot(along)/step+(stationary&&diagonal?.5:0)+4)*bins)
      reach=Math.max(reach,Math.abs(xs[i]))
      const y=ys[i]
      const z=v.dot(along)
      if(stationary){
        for(let j=y-1;j<=y+1;j++)capRadii[j]=Math.max(capRadii[j],Math.abs(z))
      }else if(y>=0&&y<height){
        const d=Math.min(step+z,step+distance-z)-capRadii[y]
        const key=stage.style+' '+variantName+' ends'
        if(d<(ends[key]?.[0]??1))ends[key]=[d,tag]
      }
    }
    if(!stationary&&reach<threshold)return
    const idx=mesh.geometry.index?.array
    const length=idx?.length??count
    for(let i=0;i<length;i+=3){
      const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2
      const l=Math.min(xs[a],xs[b],xs[c])
      const r=Math.max(xs[a],xs[b],xs[c])
      if(!stationary&&Math.max(r,-l)<threshold)continue
      const lo=Math.min(ys[a],ys[b],ys[c]),hi=Math.max(ys[a],ys[b],ys[c])
      const start=Math.min(zs[a],zs[b],zs[c]),end=Math.max(zs[a],zs[b],zs[c])
      if(lo<0||hi>=height||start<0)throw Error('Grid overflow')
      for(let y=lo;y<=hi;y++)for(let z=start;z<=end;z++){
        const j=y*bins+z%bins
        if(stationary){
          if(width+l<offsets[j]){offsets[j]=width+l;labels[j]=who}
          if(width-r<offsets[j+cap]){offsets[j+cap]=width-r;labels[j+cap]=who}
        }else{
          if(offsets[j]-r<stats[0]){stats[0]=offsets[j]-r;stats[1]=tag;stats[2]=labels[j]+' R '+r.toFixed(3)}
          if(offsets[j+cap]+l<stats[0]){stats[0]=offsets[j+cap]+l;stats[1]=tag;stats[2]=labels[j+cap]+' L '+l.toFixed(3)}
        }
      }
    }
  }
  stage.inLibrary=false
  for(const style of styles) {
    stage.setStyle(style)
    stage.orient(yaw,playAngle(style))
    stage.sync({board},photo?new Map(board.filter(Boolean).map(p=>[p.id,fixture])):new Map())
    offsets.fill(1)
    capRadii.fill(0)
    for(const sec of [0,3.25,12.45]){
      stage.arrange(undefined,(model,square)=>({pose:sampleIdle(model.piece.role,model.seed,sec),at:center(square)}))
      for(const {model} of stage.actors.values()){
        model.root.updateMatrixWorld(true)
        model.root.traverseVisible(m=>{
          if(m.isMesh)triangles(m,model.root.position,true,[model.piece.role,model.piece.color,sec].join('/'))
        })
      }
    }
    threshold=offsets.reduce((min,n)=>Math.min(n,min),1)-.02
    stage.sync({board:board.map((_,i)=>i===from?bishop:null)},photo?new Map([[lead,fixture]]):new Map())
    const model=stage.actors.get(lead).model,arms=limbs(model)
    const start=center(from)
    for(const variant of variants)for(const seed of seeds)for(let i=1;i<scan;i++){
      const mark=i/scan,t=gestureCue(seed,mark)
      const spec={role:'b',variant,distance,seed}
      const frame=path(sampleMove(spec,t),from,to,yaw,entrance(t))
      stage.arrange(undefined,()=>frame,{spec,t,lead})
      stage.props.root.updateMatrixWorld(true)
      function check(mesh,name){
        variantName=variant
        const key=style+' '+variant+' '+name
        stats=results[key]??=[1]
        tag=[seed,mark.toFixed(3),mesh.name].join('/')
        triangles(mesh,start,false)
      }
      for(const m of arms)check(m,'arms')
      stage.props.root.traverseVisible(o=>{if(o.isMesh)check(o,'props')})
      n++
    }
  }
  return n+' poses\n'+Object.entries({...results,...ends}).map(([k,[v,...rest]])=>[k,v.toFixed(5),...rest].join(' ')).join('\n')
}
