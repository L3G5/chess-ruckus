import {Raycaster, Vector3} from 'three'

export function report(stage) {
  const camera=stage.camera
  const cast=new Raycaster()
  const actors=[...stage.actors.values()]
  const files=new Map(actors.map(({model,square})=>[model,square&7]))
  const players=actors.map(({model})=>model)
  const target=new Vector3()
  function blocked(collection,mark) {
    target.copy(mark).sub(camera.position)
    cast.far=target.length()-.0002
    cast.set(camera.position,target.normalize())
    return !!cast.intersectObjects(collection,true).length
  }
  const measure=m=>{
    const feature=m.face.root.children[1]
    const at=(index)=>feature.localToWorld(new Vector3().fromBufferAttribute(feature.geometry.attributes.position,index))
    const chin=stage.project(m.head.localToWorld(new Vector3(0,-.143,.136)))
    const brow=stage.project(m.head.localToWorld(new Vector3(0,.026,.141)))
    const data={id:m.piece.id,role:m.piece.role,range:chin.y-brow.y,eyes:0,brows:0,cross:0,gap:null}
    for (const start of [0,337]) {
      data.eyes+=Number(!blocked([m.dress.hat,m.face.root.children[0]],at(start+52+48)))
      data.brows+=Number(!blocked([m.dress.hat,m.face.root.children[0]],at(start+293+16)))
    }
    const badge=m.medallion
    const center=stage.project(badge.localToWorld(new Vector3()))
    for (const n of players){
      if(n===m||files.get(n)!==files.get(m))continue
      const here=stage.project(n.root.position)
      if(here.y<center.y||here.y>center.y+stage.height*.35)continue
      let bottom=0,top=Infinity
      for(let k=0;k<48;k++){
        const angle=k/48*Math.PI*2
        const pt=badge.localToWorld(new Vector3(.135*Math.sin(angle),.135*Math.cos(angle),0))
        bottom=Math.max(bottom,stage.project(pt).y)
        data.cross+=Number(blocked([n.head],pt))
      }
      const pt=new Vector3()
      n.head.traverse(node=>{
        const p=node.geometry?.attributes.position
        if(!p)return
        for(let i=0;i<p.count;i++){
          const s=stage.project(pt.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld))
          if(Math.abs(s.x-center.x)<.022*stage.height)top=Math.min(top,s.y)
        }
      })
      data.gap=top-bottom
    }
    return data
  }
  return players.map(measure)
}
