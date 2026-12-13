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
export function lane(stage,{styles,seat,actor,variants,seeds,scan,photo,packed,fixture}) {
  const from=packed==='back'?7:0
  const far=packed==='back'?56:63
  let distance=0
  const step=Math.SQRT2
  const width=1/step
  const yaw=seat==='b'?Math.PI:0
  const along=center(far).sub(center(from)).normalize()
  const bins=70,height=bins*3,cap=bins*height
  const offsets=new Float32Array(2*cap)
  const labels=new Array(2*cap)
  // The same diagonal can be occupied one square beyond either endpoint.
  // Include a second envelope in planes across the direction of travel.
  const ends=new Float32Array(4*cap),whoEnds=new Array(4*cap)
  const board=createPosition().board
  const bishop=board[actor==='w'?5:61]
  const lead=bishop.id
  const results={}
  const v=new Vector3()
  let n=0,xs,ys,zs,alongZ,stats,limit,tag,threshold
  function triangles(mesh,origin,stationary,who) {
    if(!mesh.visible)return
    const vertices=mesh.geometry.attributes.position
    const count=vertices.count
    if(!xs||xs.length<count){xs=new Float32Array(count);ys=new Int32Array(count);zs=new Int32Array(count);alongZ=new Float32Array(count)}
    let reach=0,reachZ=-Infinity
    for(let i=0;i<count;i++){
      v.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld).sub(origin)
      xs[i]=v.x*along.z-v.z*along.x
      ys[i]=Math.floor((v.y+.4)*bins)
      const progress=alongZ[i]=v.dot(along)
      reachZ=Math.max(reachZ,-progress,progress-distance)
      zs[i]=Math.floor((v.dot(along)/step+(stationary?.5:0)+4)*bins)
      reach=Math.max(reach,Math.abs(xs[i]))
    }
    if(!stationary&&reach<threshold&&reachZ<.7)return
    const idx=mesh.geometry.index?.array
    const length=idx?.length??count
    for(let i=0;i<length;i+=3){
      const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2
      const l=Math.min(xs[a],xs[b],xs[c])
      const r=Math.max(xs[a],xs[b],xs[c])
      const lo=Math.min(ys[a],ys[b],ys[c]),hi=Math.max(ys[a],ys[b],ys[c])
      if(stationary||reachZ>.7){
        const rear=-Math.min(alongZ[a],alongZ[b],alongZ[c])
        const front=Math.max(alongZ[a],alongZ[b],alongZ[c])
        if(stationary||rear>.7||front-distance>.7){
          const left=Math.max(0,Math.floor((1+l)*bins)),right=Math.min(2*bins-1,Math.floor((1+r)*bins))
          for(let y=lo;y<=hi;y++)for(let x=left;x<=right;x++){
            const j=y*2*bins+x,k=j+2*cap
            if(stationary){
              if(step-rear<ends[j]){ends[j]=step-rear;whoEnds[j]=who}
              if(step-front<ends[k]){ends[k]=step-front;whoEnds[k]=who}
            }else{
              const beyond=ends[j]-front+distance,before=ends[k]-rear
              if(beyond<limit[0]){limit[0]=beyond;limit[1]=tag;limit[2]=whoEnds[j]+' terminal'}
              if(before<limit[0]){limit[0]=before;limit[1]=tag;limit[2]=whoEnds[k]+' initial'}
            }
          }
        }
      }
      if(!stationary&&Math.max(r,-l)<threshold)continue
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
    stage.sync({board},new Map())
    offsets.fill(1)
    ends.fill(2)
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
    for(const files of [1,2,3,4,5,6,7])for(const variant of variants)for(const seed of seeds)for(let i=1;i<scan;i++){
      const to=from+files*(far-from)/7
      distance=files*step
      const mark=i/scan,t=gestureCue(seed,mark)
      const spec={role:'b',variant,distance,seed}
      const frame=path(sampleMove(spec,t),from,to,yaw,entrance(t))
      stage.arrange(undefined,()=>frame,{spec,t,lead})
      stage.props.root.updateMatrixWorld(true)
      function check(mesh,name){
        const key=style+' '+variant+' '+name
        stats=results[key]??=[1]
        limit=results[key+' ends']??=[1]
        tag=[files,seed,mark.toFixed(3),mesh.name].join('/')
        triangles(mesh,start,false)
      }
      for(const m of arms)check(m,'arms')
      stage.props.root.traverseVisible(o=>{if(o.isMesh)check(o,'props')})
      n++
    }
  }
  return n+' poses\n'+Object.entries(results).map(([k,[v,...rest]])=>[k,v.toFixed(5),...rest].join(' ')).join('\n')
}
