import { Vector3,Vector4,type Mesh,type PerspectiveCamera,type WebGLRenderer } from 'three'
import {boardY} from './table'
import type {Markers} from './markers'

const leftRay=new Vector3(),rightRay=new Vector3()
const bounds=new Float64Array(34)

/** Find an inner screen rectangle completely covered by the opaque squares.
 * Along a horizontal scan line unnormalized camera rays vary linearly.
 * Intersect four half-planes at each height. The surface is convex, so any
 * two rows and their shared width enclose only the top of the board. */
export function opening(camera:PerspectiveCamera) {
  const c=camera.position, h=c.y-(boardY-.001)
  if(h<=camera.near || c.length()+6>=camera.far)return
  const extent=3.97 // Leave a border for the outside edges and antialiasing.
  let best=0,x0=0,y0=0,x1=0,y1=0
  for(let j=0;j<=16;j++){
    const a=j/8-1
    leftRay.set(-1,a,0).unproject(camera).sub(c)
    rightRay.set(1,a,0).unproject(camera).sub(c)
    let l=0,r=1
    for(let i=0;i<4;i++){
      // A point on the lid is c - ray * h / ray.y. Keep the portion
      // where extent + sign * point[axis] is nonnegative.
      const sign=i%2?1:-1
      const axis=i<2?'x':'z'
      const edge=extent+sign*c[axis]
      const m=sign*h*leftRay[axis]-edge*leftRay.y
      const n=sign*h*rightRay[axis]-edge*rightRay.y
      if(m<0&&n<0){l=1;r=0;break}
      if(m<0)l=Math.max(l,m/(m-n))
      if(n<0)r=Math.min(r,m/(m-n))
    }
    bounds[j*2]=l
    bounds[j*2+1]=r
    if(l>=r)continue
    for(let k=0;k<j;k++){
      const left=Math.max(l,bounds[k*2]),right=Math.min(r,bounds[k*2+1])
      const area=(j-k)*(right-left)
      if(area>best){best=area;x0=left;x1=right;y0=k/16;y1=j/16}
    }
  }
  if(best<16*.22)return
  return {x0,y0,x1,y1}
}

type Rect=[number,number,number,number]

/** Keep the same material and geometry in draw order. Draw only the visible
 * strips, each clipped to disjoint physical pixels. The usual renderer
 * handles the first strip. Restore callbacks and state even on a failed draw. */
function limit(renderer:WebGLRenderer,mesh:Mesh,strips:Rect[]) {
  if(!strips.length) {
    mesh.visible=false
    return ()=>{mesh.visible=true}
  }
  const ratio=renderer.getPixelRatio()
  const saved=renderer.getScissor(new Vector4())
  const before=mesh.onBeforeRender,after=mesh.onAfterRender
  const set=([x,y,w,h]:Rect)=>renderer.setScissor(x/ratio,y/ratio,w/ratio,h/ratio)
  let active=false
  const restore=()=>{
    if(!active)return
    renderer.setScissorTest(false)
    renderer.setScissor(saved)
    active=false
  }
  mesh.onBeforeRender=()=>{
    active=true
    set(strips[0])
    renderer.setScissorTest(true)
  }
  mesh.onAfterRender=(r,scene,c,g,m)=>{
    const group={start:0,count:g.index?.count??g.attributes.position.count}
    try{
      for(let i=1;i<strips.length;i++){
        set(strips[i])
        r.renderBufferDirect(c,scene,g,m,mesh,group)
      }
    }finally{restore()}
  }
  return ()=>{
    mesh.onBeforeRender=before
    mesh.onAfterRender=after
    restore()
  }
}

export function clipFrame(r:WebGLRenderer,frame:Mesh,camera:PerspectiveCamera) {
  if(r.getScissorTest()||r.getRenderTarget()||!frame.visible)return
  const rect=opening(camera)
  if(!rect)return
  const {x0,x1,y0,y1}=rect
  const {width,height}=r.domElement
  const left=Math.ceil(x0*width),right=Math.floor(x1*width)
  const bottom=Math.ceil(y0*height),top=Math.floor(y1*height)
  if(right<=left||top<=bottom)return
  const strips:Rect[]=[]
  if(left>0)strips.push([0,bottom,left,top-bottom])
  if(right<width)strips.push([right,bottom,width-right,top-bottom])
  if(bottom>0)strips.push([0,0,width,bottom])
  if(top<height)strips.push([0,top,width,height-top])
  return limit(r,frame,strips)
}

const at=new Vector3()
/** The hint texture spans the whole board, but usually only two squares
 * have ink. Leave extra space around them for anisotropic filtering. */
export function clipHints(r:WebGLRenderer,marks:Markers,camera:PerspectiveCamera){
  const mesh=marks.mesh
  if(!mesh.visible||r.getScissorTest()||r.getRenderTarget())return
  if(!marks.marked.size)return limit(r,mesh,[])
  let left=1,bottom=1,top=-1,right=-1
  for(const sq of marks.marked)for(let i=0;i<4;i++){
    at.set((sq&7)-3.5+(i&1?.64:-.64),boardY+.008,3.5-(sq>>3)+(i&2?.64:-.64)).project(camera)
    if(at.z< -1||at.z>1)return
    left=Math.min(left,at.x)
    right=Math.max(right,at.x)
    bottom=Math.min(bottom,at.y)
    top=Math.max(top,at.y)
  }
  const {width,height}=r.domElement
  const x0=Math.max(0,Math.floor((left+1)*width/2)-16),x1=Math.min(width,Math.ceil((right+1)*width/2)+16)
  const y0=Math.max(0,Math.floor((bottom+1)*height/2)-16),y1=Math.min(height,Math.ceil((top+1)*height/2)+16)
  if(x0>=x1||y0>=y1)return limit(r,mesh,[])
  if((x1-x0)*(y1-y0)>.80*width*height)return
  return limit(r,mesh,[[x0,y0,x1-x0,y1-y0]])
}
