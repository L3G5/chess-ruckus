import { Box3, Matrix4, Triangle, Vector3 } from 'three'

// Conservative rectangular envelopes for the ivory page and the slightly
// rotated tan backing. Check each triangle including edges spanning the page.
const page=new Box3(new Vector3(-.578,-.202,-.007),new Vector3(.022,.202,.012))
const backing=new Box3(new Vector3(-.3075,-.2055,-.006),new Vector3(.3075,.2055,.006))
const tilt=new Matrix4().makeRotationZ(.046).setPosition(-.286,-.003,-.012).invert()
const print=page.clone()
print.max.x=-.055
const barrel=new Box3(new Vector3(-.02,-.689,-.02),new Vector3(.02,0,.02))
const pencilSpace=new Matrix4()
const inverse=new Matrix4(),sheetBack=new Matrix4(),matrix=new Matrix4()
const vertex=new Vector3(),tri=new Triangle(),bbox=new Box3()
function crosses(model,plane,box){
  if(!model.visible)return false
  const g=model.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  matrix.multiplyMatrices(plane,model.matrixWorld)
  if(!bbox.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(box))return false
  const pts=g.attributes.position,index=g.index.array
  for(let i=0;i<index.length;i+=3){
    tri.a.fromBufferAttribute(pts,index[i]).applyMatrix4(matrix)
    tri.b.fromBufferAttribute(pts,index[i+1]).applyMatrix4(matrix)
    tri.c.fromBufferAttribute(pts,index[i+2]).applyMatrix4(matrix)
    if(box.intersectsTriangle(tri))return true
  }
  return false
}
function arm(model,n){
  if(model.dress)return model.dress.body.children.slice(1+3*n,4+3*n)
  const {upper,lower,pin}=model.arms[n]
  return [upper,lower,model.handAnchor(n?1:-1),pin]
}
export function measure(){
  let count=0,miss=0,maxForearm=0,maxUpper=0,delta=0,near=1,far=0
  const problems={}
  function check(time,part,error){
    if(!error)return
    const record=problems[part]??={n:0,first:+time.toFixed(3)}
    record.n++
    record.last=+time.toFixed(3)
  }
  function frame(time,a,b,root){
    ++count
    root.updateMatrixWorld(true)
    const sheet=root.getObjectByName('Evening edition')
    const pencil=root.getObjectByName('Red pencil')
    const line=root.getObjectByName('Diagonal')
    inverse.copy(sheet.matrixWorld).invert()
    sheetBack.multiplyMatrices(tilt,inverse)
    const left=arm(a,0),right=arm(a,1),king=arm(b,0)
    const hits=o=>crosses(o,inverse,page)||crosses(o,sheetBack,backing)
    const arms=new Set([...left,...right])
    a.root.traverseVisible(o=>{
      if(o.isMesh&&!arms.has(o))check(time,a.photo&&o.parent===a.photo?'photo':'body',hits(o))
    })
    maxForearm=Math.max(maxForearm,left[1].scale.y)
    maxUpper=Math.max(maxUpper,left[0].scale.y)
    for(const [side,parts] of [['left',left],['right',right],['king',king]]){
      for(const [i,o] of parts.entries()){
        if(side==='right'&&i===2)continue
        check(time,side+' '+['upper','forearm','hand','pin'][i],hits(o))
      }
    }
    // The gripping glove is allowed to overlap only the right margin.
    check(time,'loose edge',!hits(right[2]))
    check(time,'grip too far in',crosses(right[2],inverse,print))
    if(!pencil)throw Error('Missing red pencil')
    check(time,'pencil',hits(pencil))
    pencilSpace.copy(pencil.matrixWorld).invert()
    check(time,'loose pencil',!crosses(left[2],pencilSpace,barrel))
    a.head.traverseVisible(o=>{
      if(o.isMesh)check(time,'pencil near head',crosses(o,pencilSpace,barrel))
    })
    vertex.setFromMatrixPosition(pencil.matrixWorld)
    const length=vertex.distanceTo(tri.a.setFromMatrixPosition(left[2].matrixWorld))
    near=Math.min(near,length)
    far=Math.max(far,length)
    if(time>=5.199&&time<=5.691){
      const err=vertex.distanceTo(tri.a.set(.424,0,0).applyMatrix4(line.matrixWorld))
      delta=Math.max(delta,err)
      check(time,'missed line',err>1e-6)
    }
    vertex.applyMatrix4(inverse)
    for(const [i,cue] of [3.18,3.44,3.73].entries()){
      if(Math.abs(cue-time)>1e-6)continue
      const dx=Math.abs(vertex.x-(-.469+.191*i)),dy=Math.abs(vertex.y-(.038-.09*i))
      miss=Math.max(miss,dx,dy)
      check(time,'missed icon',Math.max(dx,dy)>.012||vertex.z>.021)
    }
  }
  const round=n=>+n.toFixed(5)
  const result=()=>({count,problems,upper:round(maxUpper),forearm:round(maxForearm),grip:[round(near),round(far)],icon:round(miss),line:round(delta)})
  return {frame,result}
}
