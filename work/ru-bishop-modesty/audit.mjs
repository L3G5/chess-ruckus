import { center,playAngle } from '/src/art/stage.ts'
import { path,entrance } from '/src/art/show.ts'
import { Cameo } from '/src/art/cameo.ts'
import { createPosition } from '/work/chess/fen.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { gestureCue,mirror } from '/work/choreography/motion.ts'
import { Matrix4,Vector3 } from 'three'
import { limbs } from '../ru-rook-lift/check.mjs'

export function audit(stage,{styles,seat,actor,variants,seeds,scan,photo,file,fixture}) {
  const yaw=seat==='b'?Math.PI:0
  const bishop=createPosition().board[(actor==='w'?0:56)+(file==='c'?2:5)]
  const lead=bishop.id
  const results={}
  const v=new Vector3(),q=new Vector3()
  const mtx=new Matrix4(),inv=new Matrix4(),pic=new Matrix4()
  let n=0
  for(const style of styles)for(const [to,angle] of [[35,0],[33,0],[29,.348],[29,.62]]) {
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
        const kind=prop?o.name:'arm'
        low(kind+' floor',floor,o)
        if(mount)low(kind+' photo',near,o)
        if(!prop)return
        inv.copy(o.matrixWorld).invert()
        const mitt=o.name.endsWith('mitten')
        const base=o.name==='Pedestal'
        if((mitt||base)&&mark>=.194&&mark<=.817) {
          const side=mitt?(o.name.startsWith('Left')?-1:1):mirror(seed)
          const h=model.handAnchor(side)
          mtx.multiplyMatrices(inv,h.matrixWorld)
          const pts=h.geometry.attributes.position
          let gap=1,far=-1
          for(let j=0;j<pts.count;j++){
            const {x,y,z}=q.fromBufferAttribute(pts,j).applyMatrix4(mtx)
            const d=mitt?Math.max(Math.sqrt(x*x+z*z)-.093,Math.abs(y)-.12):
              Math.max(Math.sqrt(x*x+z*z)-.026,Math.abs(y)-.073)
            gap=Math.min(gap,d)
            far=Math.max(far,d)
          }
          if(mitt)low('mitten fit',-far,o)
          else low('grip',-gap,o)
        }
        let conflict=1,bone=''
        function testBody(mesh){
          if(!mesh.isMesh||arms.includes(mesh)||(o.name==='Ear'&&mesh.name!=='Left mitten'&&mesh.name!=='Right mitten'))return
          mtx.multiplyMatrices(inv,mesh.matrixWorld)
          const pts=mesh.geometry.attributes.position
          for(let j=0;j<pts.count;j++){
            const {x,y,z}=q.fromBufferAttribute(pts,j).applyMatrix4(mtx)
            const d=base?Math.max(Math.sqrt(x*x+z*z)-.146,Math.abs(y-.125)-.051):
              o.name==='Ear'?Math.max(Math.hypot(x-.18,.735*(y-.034))-.182,Math.abs(z-.046)-.067):
              mitt?Math.min(Math.max(Math.sqrt(x*x+1.424*z*z)-.123,Math.abs(y-.057)-.171),
                  Math.hypot(x+.112,.67*(y-.043),z)-.069):
              Math.max(Math.sqrt(x*x+z*z)-.115,Math.abs(y-.134)-.134)
            if(d<conflict){
              conflict=d
              bone=(mesh.name||((mesh.parent===model.head||mesh.parent?.parent===model.head)?'head':mesh===model.medallion?'badge':'body'))+' '+[x,y,z].map(x=>x.toFixed(2)).join(',')
            }
          }
        }
        if(o.name==='Ear')stage.props.root.traverseVisible(testBody)
        else model.root.traverseVisible(testBody)
        low(o.name+' body',conflict,o,bone)
      }
      for(const m of arms)check(m,false)
      stage.props.root.traverseVisible(o=>{if(o.isMesh)check(o,true)})
      n++
    }
    stage.sync({board:[]},new Map())
  }
  return n+' poses\n'+Object.entries(results).map(([k,[v,...rest]])=>[k,v.toFixed(5),...rest].join(' ')).join('\n')
}
