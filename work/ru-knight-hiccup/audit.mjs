import { center,playAngle } from '/src/art/stage.ts'
import { path,entrance } from '/src/art/show.ts'
import { Cameo } from '/src/art/cameo.ts'
import { createPosition } from '/work/chess/fen.ts'
import { sampleMove } from '/work/choreography/index.ts'
import { sampleIdle } from '/work/choreography/reactions.ts'
import { gestureCue, mirror } from '/work/choreography/motion.ts'
import { Matrix4,Vector3 } from 'three'
import { limbs } from '../ru-rook-lift/check.mjs'

const p=new Vector3(),q=new Vector3(),matrix=new Matrix4()
const height=100
// Stack the maximum horizontal extent of the entire cast at each height.
// Include two extra slices at both ends to catch a long narrow triangle.
function neighbours(stage,photo,fixture) {
  const pieces=createPosition().board
  stage.sync({board:pieces},photo?new Map(pieces.filter(Boolean).map(p=>[p.id,fixture])):new Map())
  const radii=new Float32Array(190)
  const n=24, planes=new Float32Array(n*190)
  const cs=Array.from({length:n},(_,i)=>Math.cos(i*2*Math.PI/n))
  const sn=Array.from({length:n},(_,i)=>Math.sin(i*2*Math.PI/n))
  for(const sec of [0,3.14,10.83]){
    stage.arrange(undefined,(model,square)=>({pose:sampleIdle(model.piece.role,model.seed,sec),at:center(square)}))
    for(const {model} of stage.actors.values()){
      model.root.updateMatrixWorld(true)
      model.root.traverseVisible(o=>{
        if(!o.isMesh)return
        const a=o.geometry.attributes.position,index=o.geometry.index?.array
        const count=index?.length??a.count
        const r=new Float32Array(a.count),h=new Int32Array(a.count)
        const xs=new Float32Array(a.count),zs=new Float32Array(a.count)
        for(let i=0;i<a.count;i++){
          p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).sub(model.root.position)
          xs[i]=p.x;zs[i]=p.z;r[i]=Math.sqrt(p.x*p.x+p.z*p.z)
          h[i]=Math.floor(p.y*height)
        }
        for(let i=0;i<count;i+=3){
          const j=index?index[i]:i,k=index?index[i+1]:i+1,l=index?index[i+2]:i+2
          const radius=Math.max(r[j],r[k],r[l])
          const hi=Math.max(h[j],h[k],h[l])+2
          const lo=Math.max(0,Math.min(h[j],h[k],h[l])-2)
          for(let h0=lo;h0<=hi;h0++)if(radii[h0]<radius)radii[h0]=radius
          if(radius<.22)continue
          for(let t=0;t<n;t++){
            const a=cs[t],b=sn[t]
            const ext=Math.max(.22,xs[j]*a+zs[j]*b,xs[k]*a+zs[k]*b,xs[l]*a+zs[l]*b)
            for(let h0=lo;h0<=hi;h0++){
              const z=h0*n+t
              if(planes[z]<ext)planes[z]=ext
            }
          }
        }
      })
    }
  }
  return function compare(x,y,z,dx,dz,best){
    const h=Math.floor(y*height),limit=radii[h]
    if(!limit)return best
    for(let i=Math.floor(x);i<=Math.ceil(x);i++)for(let j=Math.floor(z);j<=Math.ceil(z);j++){
      if((i===0&&j===0)||(i===dx&&j===dz))continue
      const a=x-i,b=z-j
      const radial=Math.sqrt(a*a+b*b)-limit
      if(radial>=best)continue
      let clearance=radial
      if(radial<.12)for(let t=0;t<n;t++){
        clearance=Math.max(clearance,a*cs[t]+b*sn[t]-planes[h*n+t])
        if(clearance>=best)break
      }
      if(clearance<best)best=clearance
    }
    return best
  }
}

// Orthographic depth ranges of a rigid mesh in three directions. Grid
// centres use barycentric interpolation to retain the shape of long faces.
function volume(o){
  const a=o.geometry.attributes.position,index=o.geometry.index?.array
  const count=index?.length??a.count
  const v=new Vector3()
  const n=330,half=n/2
  const grids=[0,1,2].map(dir=>{
    const min=new Float32Array(n*n).fill(10),max=new Float32Array(n*n).fill(-10)
    const x=new Float32Array(a.count),y=new Float32Array(a.count),z=new Float32Array(a.count)
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i)
      x[i]=v.getComponent(dir)*n+half
      y[i]=v.getComponent((dir+1)%3)*n+half
      z[i]=v.getComponent((dir+2)%3)
    }
    for(let i=0;i<count;i+=3){
      const j=index?index[i]:i,k=index?index[i+1]:i+1,l=index?index[i+2]:i+2
      const dx=x[k]-x[j],dy=y[k]-y[j],ex=x[l]-x[j],ey=y[l]-y[j]
      const d=dx*ey-dy*ex
      if(!d)continue
      const xl=Math.max(0,Math.ceil(Math.min(x[l],x[k],x[j]))),xh=Math.min(n-1,Math.max(x[l],x[k],x[j]))
      const yl=Math.max(0,Math.ceil(Math.min(y[l],y[k],y[j]))),yh=Math.min(n-1,Math.max(y[l],y[k],y[j]))
      for(let u=xl;u<=xh;u++)for(let w=yl;w<=yh;w++){
        const r=((u-x[j])*ey-(w-y[j])*ex)/d,s=(dx*(w-y[j])-dy*(u-x[j]))/d
        if(r<0||s<0||r+s>1)continue
        const h=z[j]+r*(z[k]-z[j])+s*(z[l]-z[j]),pos=u+w*n
        min[pos]=Math.min(min[pos],h)
        max[pos]=Math.max(max[pos],h)
      }
    }
    return {min,max}
  })
  const [a0,a1,a2]=grids
  return ({x,y,z})=>{
    const i=Math.round(x*n+half),j=Math.round(y*n+half),k=Math.round(z*n+half)
    if(Math.min(i,j,k)<0||Math.max(i,j,k)>=n)return 1
    const ij=i+n*j,jk=j+n*k,ki=k+n*i
    return Math.max(z-a0.max[ij],a0.min[ij]-z,x-a1.max[jk],a1.min[jk]-x,y-a2.max[ki],a2.min[ki]-y)
  }
}

export function audit(stage,{styles,seat,actor,variants,seeds,scan,photo,fixture,packed,queenside}) {
  const yaw=seat==='b'?Math.PI:0
  const knight=createPosition().board[(actor==='w'?0:56)+(queenside?1:6)],lead=knight.id
  const from=27, origin=center(from)
  const results={}
  const pic=new Matrix4(),finger=new Matrix4()
  let n=0
  const grids=new WeakMap()
  const solid=mesh=>{
    if(!grids.has(mesh.geometry))grids.set(mesh.geometry,volume(mesh))
    return grids.get(mesh.geometry)
  }
  for(const style of styles) {
    stage.setStyle(style)
    stage.orient(yaw,playAngle(style))
    const compare=packed&&neighbours(stage,photo,fixture)
    const board=Array(64).fill(null)
    board[from]=knight
    stage.sync({board},photo?new Map([[lead,fixture]]):new Map())
    const model=stage.actors.get(lead).model,arms=limbs(model)
    let mount
    model.head.traverse(o=>{if(o instanceof Cameo)mount=o})
    if(photo!==Boolean(mount))throw Error('No portrait')
    const body=[]
    if(!packed){
      const hat=model.dress?.hat.children[0]??model.head.children[0]
      const face=model.face?.root?.children[0]
      for(const [i,o] of [hat,face].entries())if(o){
        body.push({o,inside:solid(o),matrix:new Matrix4(),name:i?'face':'head'})
      }
    }
    for(const elevation of packed?[playAngle(style)]:[.348,playAngle(style)]) {
      stage.poseView={yaw,elevation}
      const to=from+(Number(packed)||15)
      const dx=center(to).x-origin.x,dz=center(to).z-origin.z
      const distance=Math.sqrt(dx*dx+dz*dz)
      for(const variant of variants)for(const seed of seeds)for(let i=1;i<scan;i++){
        const mark=i/scan,t=gestureCue(seed,mark)
        const spec={role:'n',variant,distance,seed}
        const frame=path(sampleMove(spec,t),from,to,yaw,entrance(t))
        stage.arrange(undefined,()=>frame,{spec,t,lead})
        stage.props.root.updateMatrixWorld(true)
        if(mount)pic.copy(mount.matrixWorld).invert()
        const palm=model.handAnchor(mirror(seed))
        finger.copy(palm.matrixWorld).invert()
        for(const b of body)b.matrix.copy(b.o.matrixWorld).invert()
        const low=(key,val,mesh,d='')=>{
          if(!Number.isFinite(val))return
          const label=[style,variant,key].join(' ')
          if(!results[label]||val<results[label][0])results[label]=[val,seed,mark.toFixed(3),elevation.toFixed(2),mesh.name,d]
        }
        function check(o,kind){
          if(!o.visible)return
          if(!packed&&kind==='arms'&&model.dress){
            low('sleeve reserve',1.41-o.scale.y,o)
            if(variant===6&&mark>=.455&&mark<=.693)low('pin sleeve reserve',1.41-o.scale.y,o)
          }
          const a=o.geometry.attributes.position
          let near=1,floor=9,adj=1,hit=1,anatomy='',location=''
          const packedLimit=packed?1.95:Infinity
          const isProp=kind==='prop'
          for(let j=0;j<a.count;j++){
            p.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
            const y=p.y-origin.y
            floor=Math.min(floor,y)
            if(y>packedLimit)continue
            if(packed){
              adj=compare(p.x-origin.x,y,p.z-origin.z,dx,dz,adj)
              continue
            }
            if(mount){
              const {x,y,z}=q.copy(p).applyMatrix4(pic)
              const d=Math.max(Math.sqrt(x*x+y*y)-1.057,z-.15,-z-.23)
              if(d<near){near=d;location=[x,y,z].map(x=>x.toFixed(2)).join(',')}
            }
            if((isProp&&o.name!=='Mouthpiece')||kind.endsWith('Hand'))for(const b of body){
              const d=b.inside(q.copy(p).applyMatrix4(b.matrix))
              if(d<hit){hit=d;anatomy=b.name+' '+q.toArray().map(x=>x.toFixed(3)).join(',')}
            }
          }
          if(packed){low(kind+' neighbors',adj,o);return}
          low(kind+' floor',floor,o)
          if(mount)low(kind+' photo',near,o,location)
          if(hit!==1)low(kind+' body',hit,o,anatomy)
          if(!isProp)return
          if(o.name==='Staff'&&mark>=.221&&mark<=.671){
            matrix.copy(o.matrixWorld).invert().multiply(palm.matrixWorld)
            const src=palm.geometry.attributes.position
            let gap=1
            for(let j=0;j<src.count;j++){
              const {x,y,z}=q.fromBufferAttribute(src,j).applyMatrix4(matrix)
              const d=Math.max(Math.sqrt(x*x+z*z)-.034,Math.abs(y)-.097)
              gap=Math.min(gap,d)
            }
            low('grip',-gap,o)
          }
          if(o.name==='Red curl'&&mark>=.455&&mark<=.693){
            matrix.multiplyMatrices(finger,o.matrixWorld)
            let gap=1
            const touch=solid(palm)
            for(let j=0;j<a.count;j++)gap=Math.min(gap,touch(q.fromBufferAttribute(a,j).applyMatrix4(matrix)))
            low('grip',-gap,o)
            low('pin depth',gap,o)
          }
        }
        if(packed&&mark>.192&&mark<.705){
          model.root.traverseVisible(o=>{if(o.isMesh&&!arms.includes(o))check(o,'flight')})
        }
        for(const o of arms)check(o,o===palm?'gripHand':o===model.handAnchor(-mirror(seed))?'freeHand':'arms')
        stage.props.root.traverseVisible(o=>{if(o.isMesh)check(o,'prop')})
        n++
      }
    }
  }
  return n+' poses\n'+Object.entries(results).map(([k,[v,...rest]])=>[k,v.toFixed(5),...rest].join(' ')).join('\n')
}
