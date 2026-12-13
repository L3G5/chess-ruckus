import { center,playAngle } from '/src/art/stage.ts'
import { path,entrance } from '/src/art/show.ts'
import { Cameo } from '/src/art/cameo.ts'
import { createPosition } from '/work/chess/fen.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue,mirror } from '/work/choreography/motion.ts'
import { Matrix4,Vector3 } from 'three'
import { limbs } from '../ru-rook-lift/check.mjs'

export function audit(stage,{styles,seat,actor,variants,seeds,scan,photo,fixture}) {
  const yaw=seat==='b'?Math.PI:0
  const bishop=createPosition().board[actor==='w'?5:61]
  const lead=bishop.id
  const results={}
  const v=new Vector3(),q=new Vector3()
  const mtx=new Matrix4(),inv=new Matrix4(),pic=new Matrix4()
  let n=0
  for(const style of styles)for(const [to,angle] of [[35,0],[33,0],[29,.348]]) {
    stage.inLibrary=angle>0
    stage.setStyle(style)
    stage.orient(yaw,playAngle(style))
    stage.poseView={yaw,elevation:angle||playAngle(style)}
    const from=26
    const start=center(from)
    const distance=start.distanceTo(center(to))
    const board=Array(64).fill(null)
    board[from]=bishop
    stage.sync({board},photo?new Map([[lead,fixture]]):new Map())
    const model=stage.actors.get(lead).model,arms=limbs(model)
    let mount
    model.head.traverse(o=>{if(o instanceof Cameo)mount=o})
    if(photo!==Boolean(mount))throw Error('No portrait')
    for(const variant of variants)for(const seed of seeds)for(let i=1;i<scan;i++){
      const mark=i/scan,t=gestureCue(seed,mark)
      const spec={role:'b',variant,distance,seed}
      const frame=path(sampleMove(spec,t),from,to,yaw,entrance(t))
      stage.arrange(undefined,()=>frame,{spec,t,lead})
      stage.props.root.updateMatrixWorld(true)
      if(mount)pic.copy(mount.matrixWorld).invert()
      const low=(key,val,mesh,d='')=>{
        if(!Number.isFinite(val))return
        const label=[style,variant,key].join(' ')
        if(!results[label]||val<results[label][0])results[label]=[val,seed,to,mark.toFixed(3),mesh.name,d]
      }
      const check=(o,prop)=>{
        if(!o.visible)return
        const p=o.geometry.attributes.position
        let near=1,floor=9
        for(let j=0;j<p.count;j++){
          v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
          floor=Math.min(floor,v.y-start.y)
          if(mount){
            q.copy(v).applyMatrix4(pic)
            near=Math.min(near,Math.max(q.x*q.x+q.y*q.y-1.057**2,q.z-.15,-q.z-.23))
          }
        }
        const kind=prop?'prop':'arm'
        low(kind+' floor',floor,o)
        if(mount)low(kind+' photo',near,o)
        if(!prop)return
        if(o.name==='Bell'&&((mark>=.50&&mark<=.551)||(mark>=.70&&mark<=.741)))low('tap',.00101-floor,o)
        inv.copy(o.matrixWorld).invert()
        if(o.name==='Receiver'||o.name==='Cloth'||o.name==='Halo'&&mark>.582){
          const h=model.handAnchor(mirror(seed))
          mtx.multiplyMatrices(inv,h.matrixWorld)
          const pts=h.geometry.attributes.position
          let gap=1
          for(let j=0;j<pts.count;j++){
            const {x,y,z}=q.fromBufferAttribute(pts,j).applyMatrix4(mtx)
            const d=o.name==='Halo'?Math.hypot(Math.hypot(x,z)-.224,y)-.047:
              Math.hypot(x,y,z)-(o.name==='Cloth'?.073:.052)
            gap=Math.min(gap,d)
          }
          if(mark>.174&&mark<(o.name==='Cloth'?.412:.837))low(o.name+(o.name==='Halo'?' proximity':' grip'),-gap,o)
        }
        if(o.name!=='Bell'&&o.name!=='Halo')return
        let conflict=1,bone=''
        model.root.traverseVisible(mesh=>{
          if(!mesh.isMesh||arms.includes(mesh))return
          mtx.multiplyMatrices(inv,mesh.matrixWorld)
          const pts=mesh.geometry.attributes.position
          for(let j=0;j<pts.count;j++){
            const {x,y,z}=q.fromBufferAttribute(pts,j).applyMatrix4(mtx)
            const r=Math.sqrt(x*x+z*z)
            const d=o.name==='Bell'?Math.max(-y,y-.257,r-Math.max(.064,.225-.935*y)):
              Math.min(Math.hypot(r-.224,y)-.052,Math.hypot(x*.55,y,z-.236)-.069)
            if(d<conflict){
              conflict=d
              bone=(mesh.parent===model.head?'head':mesh===model.medallion?'badge':'body')+' '+[x,y,z].map(x=>x.toFixed(2)).join(',')
            }
          }
        })
        low('body',conflict,o,bone)
      }
      model.root.traverseVisible(m=>{
        if(!m.isMesh||arms.includes(m))return
        const pts=m.geometry.attributes.position
        let h=99
        for(let i=0;i<pts.count;i++)h=Math.min(h,v.fromBufferAttribute(pts,i).applyMatrix4(m.matrixWorld).y-start.y)
        low('body floor',h,m)
      })
      for(const m of arms)check(m,false)
      stage.props.root.traverseVisible(o=>{if(o.isMesh)check(o,true)})
      n++
    }
    stage.sync({board:[]},new Map())
  }
  return n+' poses\n'+Object.entries(results).map(([k,[v,...rest]])=>[k,v.toFixed(5),...rest].join(' ')).join('\n')
}
