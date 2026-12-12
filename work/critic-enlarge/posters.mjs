export default async function({p,tap,press,shot,measure,clip,key}){
  await press('f')
  await p.waitForTimeout(220)
  const issues=await p.evaluate(async ()=>{
    const {posterPose}=await import('/src/library/pace.ts')
    const a=game.menu.library,stage=a.theatre.stage,render=stage.paint.render,issues=[]
    try{
      stage.paint.render=()=>{}
      for(const c of a.clips){
        a.load(c,undefined,42,true)
        const canvas=document.querySelector('#preview').getBoundingClientRect(),btn=document.querySelector('#watch').getBoundingClientRect()
        let n=0,highest=0
        for(const root of [...Array.from(stage.actors.values()).map(o=>o.model.root),stage.props.root]){
          root.updateMatrixWorld(true)
          const v=root.position.clone(),m=root.matrixWorld.clone()
          root.traverseVisible(o=>{
            if(!o.isMesh||!o.geometry?.attributes.position||!o.material?.visible) return
            const attr=o.geometry.attributes.position
            m.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse).multiply(o.matrixWorld)
            for(let j=0;j<attr.count;j+=Math.max(1,Math.floor(attr.count/28))){
              v.fromBufferAttribute(attr,j).applyMatrix4(m)
              const x=(v.x+1)/2*canvas.width+canvas.x,y=(1-v.y)/2*canvas.height+canvas.y
              if(x>=btn.left&&x<btn.right&&y>=btn.top&&y<btn.bottom) { n++;highest=Math.max(highest,y-btn.top) }
            }
          })
        }
        if(n>0)issues.push({id:c.id,n,px:Math.round(highest)})
      }
    }finally{stage.paint.render=render}
    return issues.sort((a,b)=>b.n-a.n)
  })
  console.log(key,'poster overlaps',issues.length,issues.slice(0,4))
  for(const {id} of issues.slice(0,4)){
    await p.evaluate(id=>{ const a=game.menu.library;a.load(a.find(id),undefined,42,true)},id)
    await shot(id)
  }
}
