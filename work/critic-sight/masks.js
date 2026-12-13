import {Matrix4, Vector3, Sphere} from 'three'
import {squareName} from '../chess/index.ts'

// An instrument for this review only. Raster actual visible mesh triangles on
// the CPU, with one depth buffer per moving actor, one for props and one for
// the rest of the cast. The four layers can be combined without hiding or
// recoloring pieces on the actual board. All coordinates are in CSS pixels.
const vp=new Matrix4(),mx=new Matrix4(),sphere=new Sphere()
let vertex=new Float64Array(65536)
const layer=()=>({d:new Float32Array(0),id:new Uint8Array(0)})
const layers=[layer(),layer(),layer(),layer()]
function reset(area){
  for(const l of layers){
    if(l.d.length<area){
      l.d=new Float32Array(area+50000)
      l.id=new Uint8Array(area+50000)
    }
    l.d.fill(1,0,area)
    l.id.fill(0,0,area)
  }
}
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const isHead=(m,model)=>{for(let p=m;p;p=p.parent)if(p===model.head)return true;return false}
const round=(x,n=1)=>+(x.toFixed(n))
const div=(x,n)=>n?round(x/n,3):null
function parts(a,key){
  const m=a.model
  const expression=m.expression??m.face?.root?.children?.[1]??m.face
  const hand1=m.handAnchor(-1),hand2=m.handAnchor(1)
  const result=[]
  m.root.traverseVisible(o=>{
    if(!o.isMesh)return
    const tag=o===expression?3:o===hand1||o===hand2?4:isHead(o,m)?2:1
    result.push({mesh:o,tag:key*4+tag})
  })
  return result
}
function metrics(m,stage){
  const {head}=m
  const mask=m.mask&&m.piece.role!=='n'?m.mask:head
  const p=mask.getWorldPosition(vec())
  const v=stage.camera.position.clone().sub(p).normalize()
  const q=stage.project(p)
  return {x:round(q.x),y:round(q.y),aim:round(v.dot(vec(0,0,1).transformDirection(mask.matrixWorld)),3)}
}
function bounds(){
  return {l:Infinity,r:-Infinity,t:Infinity,b:-Infinity}
}
function expand(box,x,y){box.l=Math.min(box.l,x);box.r=Math.max(box.r,x);box.t=Math.min(box.t,y);box.b=Math.max(box.b,y)}
// x,y are screen coordinates, so front-facing triangles are clockwise.
// Interpolating post-projection depth in screen space matches GL depth.
function raster(mesh,target,tag,c){
  const g=mesh.geometry,coord=g.attributes.position.array
  const e=mx.multiplyMatrices(vp,mesh.matrixWorld).elements
  if(vertex.length<coord.length)vertex=new Float64Array(coord.length+8192)
  const a=vertex,{scale,x0,y0,hw,hh,w,h}=c
  for(let j=0;j<coord.length;j+=3){
    const x=coord[j],y=coord[j+1],z=coord[j+2]
    const u=1/(e[3]*x+e[7]*y+e[11]*z+e[15])
    a[j]=((e[0]*x+e[4]*y+e[8]*z+e[12])*u+1)*hw*scale-x0-.5
    a[j+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*u)*hh*scale-y0-.5
    a[j+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*u
  }
  const id=g.index?.array,nt=id?.length??coord.length/3
  const side=mesh.material.side
  const depth=target.d,label=target.id
  const sign=mesh.matrixWorld.determinant()<0?-1:1
  for(let j=0;j<nt;j+=3){
    const ai=(id?id[j]:j)*3,bi=(id?id[j+1]:j+1)*3,ci=(id?id[j+2]:j+2)*3
    const ax=a[ai],ay=a[ai+1],az=a[ai+2],bx=a[bi],by=a[bi+1],cx=a[ci],cy=a[ci+1]
    const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay
    const det=ex*fy-ey*fx
    if(!det||(side===0&&det*sign>=0)||(side===1&&det*sign<=0))continue
    const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
    if(r<l)continue
    const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),b=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
    if(b<t)continue
    const ix=fy/det,iy=-fx/det,jx=-ey/det,jy=ex/det
    const dz1=a[bi+2]-az,dz2=a[ci+2]-az
    for(let y=t;y<=b;y++){
      const u0=(y-ay)*iy,v0=(y-ay)*jy
      for(let x=l,k=y*w+l;x<=r;x++,k++){
        const u=(x-ax)*ix+u0,v=(x-ax)*jx+v0
        if(u<0||v<0||u+v>1)continue
        const d=az+u*dz1+v*dz2
        if(d<depth[k]&&d>=-1){
          depth[k]=d
          label[k]=tag
        }
      }
    }
  }
}
function onTarget(mesh,c){
  const g=mesh.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  sphere.copy(g.boundingSphere).applyMatrix4(mesh.matrixWorld)
  const v=sphere.center.applyMatrix4(c.camera.matrixWorldInverse)
  const z=-v.z,d=sphere.radius
  if(z<=d)return true
  const rx=c.focal*d*(1+Math.abs(v.x/z))/(z-d),ry=c.focal*d*(1+Math.abs(v.y/z))/(z-d)
  const x=(c.hw+c.focal*v.x/z)*c.scale-c.x0
  const y=(c.hh*(1+c.oy)-c.focal*v.y/z)*c.scale-c.y0
  return x+rx*c.scale>=0&&x-rx*c.scale<c.w&&y+ry*c.scale>=0&&y-ry*c.scale<c.h
}
const count=()=>Array(10).fill(0)
function bubble(stage){
  const b=document.getElementById('bubble')
  if(b.hidden||getComputedStyle(b).visibility==='hidden')return null
  const r=b.getBoundingClientRect(),s=stage.canvas.getBoundingClientRect()
  return {l:r.left-s.left,t:r.top-s.top,r:r.right-s.left,b:r.bottom-s.top}
}
export function measure(ppu=100){
  const clip=game.main.motion
  const {piece,captured}=clip.turn.result
  const lead=stage.actors.get(piece.id),victim=stage.actors.get(captured.id)
  const {camera,width,height}=stage,hw=width/2,hh=height/2
  const focal=hh*camera.projectionMatrix.elements[5]
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const people=[lead,victim]
  const marks=people.map(p=>metrics(p.model,stage))
  const groups=people.map(parts)
  groups.push([])
  stage.props.root.traverseVisible(o=>{if(o.isMesh)groups[2].push({mesh:o,tag:9})})
  const dist=-lead.model.head.getWorldPosition(vec()).applyMatrix4(camera.matrixWorldInverse).z
  const scale=ppu*dist/focal
  const area=bounds()
  let margin=Infinity
  for(const group of groups)for(const {mesh} of group){
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    const m=mx.multiplyMatrices(vp,mesh.matrixWorld)
    for(let i=0;i<8;i++){
      const a=vec(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z).applyMatrix4(m)
      expand(area,hw*(1+a.x),hh*(1-a.y))
    }
  }
  const x0=Math.floor(area.l*scale)-3,y0=Math.floor(area.t*scale)-3
  const w=Math.ceil(area.r*scale)-x0+3,h=Math.ceil(area.b*scale)-y0+3
  if(w*h>2000000)throw Error('Mask extent '+[w,h])
  const c={camera,hw,hh,focal,oy:camera.projectionMatrix.elements[9],scale,x0,y0,w,h}
  reset(w*h)
  for(const [i,group] of groups.entries())for(const {mesh,tag} of group)raster(mesh,layers[i],tag,c)
  for(const actor of stage.actors.values()){
    if(people.includes(actor))continue
    const {model,square}=actor
    model.root.traverseVisible(mesh=>{
      if(!mesh.isMesh||!onTarget(mesh,c))return
      raster(mesh,layers[3],1+square+(isHead(mesh,model)?64:0),c)
    })
  }
  const [a,b,p,s]=layers,all=count(),alone=count(),own=count(),lost=count(),crop=count(),caption=count()
  const villains={},propCover=count(),leadCover=count(),victimCover=count()
  const box=[bounds(),bounds(),bounds()]
  const [A,B]=marks
  const x1=(A.x*scale-x0),y1=(A.y*scale-y0),dx=(B.x-A.x)*scale,dy=(B.y-A.y)*scale
  const dl=Math.hypot(dx,dy)||1,band=ppu*.20
  let bridge=0,back=0,backs={},screen=0
  const bubbleRect=bubble(stage)
  for(let k=0;k<w*h;k++){
    const x=k%w,y=(k-x)/w,u=(x+x0+.5)/scale,v=(y+y0+.5)/scale
    const t=((x-x1)*dx+(y-y1)*dy)/(dl*dl),r=Math.abs((x-x1)*dy-(y-y1)*dx)/dl
    const mid=t>.14&&t<.86&&r<band
    const tid=a.d[k]<b.d[k]?0:1,idx=layers[tid].d[k]<p.d[k]?tid:2,d=layers[idx].d[k],tag=layers[idx].id[k]
    if(mid){
      bridge++
      if(!tag&&s.id[k]>64){
        back++
        const who=squareName(s.id[k]-65)
        backs[who]=(backs[who]??0)+1
      }
    }
    if(!tag)continue
    screen++
    margin=Math.min(margin,u,v,width-u,height-v)
    for(const l of [a,b,p])if(l.id[k])own[l.id[k]]++
    alone[tag]++
    if(a.id[k]&&idx!==0)leadCover[tag]++
    if(b.id[k]&&idx!==1)victimCover[tag]++
    if(p.id[k]&&idx!==2)propCover[tag]++
    if(s.d[k]<d){
      lost[tag]++
      const who=squareName((s.id[k]-1)%64)
      villains[who]=(villains[who]??0)+1
      continue
    }
    if(u<0||v<0||u>width||v>height)crop[tag]++
    else if(bubbleRect&&u>=bubbleRect.l&&u<=bubbleRect.r&&v>=bubbleRect.t&&v<=bubbleRect.b)caption[tag]++
    else all[tag]++
    expand(box[idx],u,v)
  }
  function chunk(arr){return [arr[1]+arr[2]+arr[3]+arr[4],arr[2]+arr[3],arr[3],arr[4],arr[5]+arr[6]+arr[7]+arr[8],arr[6]+arr[7],arr[7],arr[8],arr[9]]}
  const dims=box.map(({l,t,r,b})=>isFinite(l)?[round(r-l),round(b-t)]:[0,0])
  return {marks,dims,margin:round(margin),scale:round(scale,4),own:chunk(own),alone:chunk(alone),all:chunk(all),lost:chunk(lost),crop:chunk(crop),caption:chunk(caption),
    block:villains,back,backs,bridge,between:div(back,bridge),screen}
}
