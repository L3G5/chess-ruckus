export default async function({p,tap,press,shot,measure,clip,key}){
  await tap('[data-film=enlarge]')
  await p.waitForTimeout(200)
  const stats=await p.evaluate(()=>{
    const a=game.menu.library,stage=a.theatre.stage
    const render=stage.paint.render
    const issues=[],sizes={}
    try {
      stage.paint.render=()=>{}
      for(const c of a.clips.filter(c=>c.group==='captures'||c.group==='antics'||c.group==='specials')){
        a.load(c,undefined,42)
        for(const pos of [0,.19,.32,.45,.51,.56,.63,.7,.74]){
          a.seek(pos)
          let x0=999,y0=999,x1=-1,y1=-1
          for(const {model} of stage.actors.values()){
            if(!model.root.visible)continue
            model.root.updateMatrixWorld(true)
            const v=model.root.position.clone()
            const m=model.root.matrixWorld.clone()
            model.root.traverseVisible(n=>{
              if(!n.isMesh||!n.geometry?.attributes.position||!n.material?.visible) return
              const attr=n.geometry.attributes.position
              m.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse).multiply(n.matrixWorld)
              const step=Math.max(1,Math.floor(attr.count/40))
              for(let i=0;i<attr.count;i+=step){
                v.fromBufferAttribute(attr,i).applyMatrix4(m)
                const x=(v.x+1)/2*stage.width,y=(1-v.y)/2*stage.height
                x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
              }
            })
          }
          const size=[x0,y0,x1,y1].map(Math.round)
          const clip=Math.round(Math.max(-x0,-y0,x1-stage.width,y1-stage.height))
          if(clip>2)issues.push({clip,id:c.id,pos,size})
          if(['rxq-encore','nxq','pxp','qxb-encore','qxn-flirt'].includes(c.id)&&[.45,.56,.7].includes(pos)) sizes[c.id+'-'+pos]=size
        }
      }
    } finally { stage.paint.render=render }
    return {stage:[stage.width,stage.height],issues:issues.sort((a,b)=>b.clip-a.clip).slice(0,7),sizes}
  })
  console.log(key,JSON.stringify(stats))
  const picks=[['rxq-encore',.45],['nxq',.56],['pxp',.58],['qxb-encore',.52],...stats.issues.slice(0,3).map(i=>[i.id,i.pos])]
  for(const [id,pos] of picks){await clip(id,pos);await shot(id+'-'+pos)}
}
