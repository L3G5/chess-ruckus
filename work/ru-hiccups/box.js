import {Vector3} from 'three'
const at=new Vector3()
export function box(st,c){
  const {model}=st.actors.get(c.id)
  if(!model.root.visible)return
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  model.root.traverseVisible(m=>{
    if(!m.isMesh)return
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      at.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).project(st.camera)
      const x=(1+at.x)*st.width/2,y=(1-at.y)*st.height/2
      left=Math.min(left,x)
      right=Math.max(right,x)
      top=Math.min(top,y)
      bottom=Math.max(bottom,y)
    }
  })
  return [left,top,right-left,bottom-top].map(Math.round)
}
