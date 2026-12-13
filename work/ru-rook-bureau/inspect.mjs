import { Matrix4, Vector3 } from 'three'
import { Stage,center,playAngle } from '/src/art/stage.ts'
import { entrance,path } from '/src/art/show.ts'
import { createPosition } from '/work/chess/fen.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue,mirror } from '/work/choreography/motion.ts'
import { Cameo } from '/src/art/cameo.ts'

const stage=new Stage(document.body.appendChild(document.createElement('canvas')))
const x=new Vector3(),y=new Vector3(),photo=new Matrix4(),local=new Matrix4()
const clasp=new Matrix4(), badge=new Matrix4()
const board=createPosition().board
const image='data:image/svg+xml,'+encodeURIComponent('<svg width="160" height="160" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="160" fill="#5889c9"/></svg>')

export function check(style,n,seeds,angles,routes,variants){
  stage.setStyle(style)
  const metrics={},times={}
  let count=0,tag
  const measure=(k,value)=>{
    if(metrics[k]===undefined||metrics[k]>value){
      metrics[k]=+value.toFixed(5)
      times[k]=tag
    }
  }
  for(const [from,to] of routes){
    const lead=board[from].id
    const start=center(from),end=center(to)
    const distance=start.distanceTo(end)
    const vertical=start.x===end.x
    for (const portrait of [true,false]){
      stage.sync({board:board.map((v,i)=>i===from?v:null)},portrait?new Map([[lead,image]]):new Map())
      const actor=stage.actors.get(lead).model
      let mount
      actor.head.traverse(o=>{if(o instanceof Cameo)mount=o})
      if(portrait!==!!mount)throw Error('Photo missing')
      for(const angle of angles)for(const yaw of [0,Math.PI]){
        stage.poseView={yaw,elevation:angle||playAngle(style)}
        for(const variant of variants)for(const seed of seeds) for(let i=1;i<n;i++){
          const mark=i/n,t=gestureCue(seed,mark)
          const spec={role:'r',variant,seed,distance}
          const pose=sampleMove(spec,t)
          const frame=path(pose,from,to,yaw,entrance(t))
          stage.arrange(undefined,()=>frame,{spec,t,lead})
          stage.props.root.updateMatrixWorld(true)
          if(mount)photo.copy(mount.matrixWorld).invert()
          local.copy(actor.head.parent.matrixWorld).invert()
          if(actor.medallion)badge.copy(actor.medallion.matrixWorld).invert()
          count++
          let grip=false
          const examine=(o,name,prop)=>{
            if(!o.visible)return
            tag=[name,from,to,seed,yaw>0?'b':'w',i/n,angle,!!mount].join('/')
            const pts=o.geometry.attributes.position
            let floor=9,adj=9,dist=9,lip=9,medal=9,gap=9
            if(name==='Handles'||name==='Application'){
              clasp.copy(o.matrixWorld).invert()
              grip=true
            }
            const testGrip=grip&&!prop&&(variant===6||name==='main')&&mark>.171&&mark<.78
            // Each painted quad has four vertices and six indices. Hidden
            // asphalt beyond the draw range has not reached the drum yet.
            const active=name==="Asphalt"?o.geometry.drawRange.count*2/3:pts.count
            for(let j=0;j<active;j++){
              x.fromBufferAttribute(pts,j).applyMatrix4(o.matrixWorld)
              floor=Math.min(floor,x.y-start.y)
              const dx=x.x-start.x,dz=x.z-start.z
              const u=vertical?dx:dz,v=(vertical?dz:dx)*Math.sign(vertical?end.z-start.z:end.x-start.x)
              adj=Math.min(adj,(1-Math.abs(u))**2+(v-Math.round(v))**2,
                u*u+Math.min((v+1)**2,(v-distance-1)**2))
              if(mount){
                y.copy(x).applyMatrix4(photo)
                const radial=Math.sqrt(y.x*y.x+y.y*y.y)
                dist=Math.min(dist,Math.max(radial-1.057,y.z-.15,-y.z-.18))
              }
              if(testGrip){
                y.copy(x).applyMatrix4(clasp)
                const radius=variant===6?.028:.02
                const end=variant===6?.431:.061
                const radial=Math.hypot(y.z,y.y)
                gap=Math.min(gap,Math.max(radial-radius,Math.abs(y.x)-end,variant===6?.29-Math.abs(y.x):-1))
              }
              if(prop&&actor.medallion){
                y.copy(x).applyMatrix4(badge)
                medal=Math.min(medal,Math.max(Math.hypot(y.x,y.y)-.139,y.z-.004,-y.z-.03))
              }
              if(prop) {
                y.copy(x).applyMatrix4(local)
                if(y.y<.18)lip=Math.min(lip,y.x*y.x+y.z*y.z)
              }
            }
            const prefix=variant+' '+name+' '
            measure(prefix+'floor',floor)
            measure(prefix+'adj',Math.sqrt(adj))
            if(mount)measure(prefix+'photo',dist)
            if(prop&&lip<9)measure(prefix+'lip',Math.sqrt(lip))
            if(medal<9)measure(prefix+'badge',medal)
            if(testGrip)measure(prefix+'contact',-gap)
            if(name==='Drum'&&mark>.24&&mark<.503)measure(prefix+'high',-floor)
          }
          stage.props.root.traverseVisible(o=>{if(o.isMesh)examine(o,o.name,true)})
          for(const side of [-1,1])examine(actor.handAnchor(side),side===mirror(seed)?'main':'other',false)
        }
      }
    }
  }
  return {metrics,times,count}
}
export function done(){stage.dispose()}
