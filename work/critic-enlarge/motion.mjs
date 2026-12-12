export default async function({p,tap,press,shot,measure,clip,key}){
  await tap('[data-film=enlarge]')
  await p.waitForTimeout(210)
  const stats=await p.evaluate(()=>{
    const a=game.menu.library,stage=a.theatre.stage,render=stage.paint.render,issues=[],drifts=[],jerks=[],fixed=[]
    let samples=0
    try {
      stage.paint.render=()=>{}
      for(const c of a.clips){
        a.load(c,undefined,42)
        const w=stage.width,h=stage.height,canvas=document.querySelector('#preview').getBoundingClientRect()
        const controls=[...document.querySelectorAll('.viewfinder button')].filter(el=>el.clientHeight>0).map(el=>{
          const r=el.getBoundingClientRect()
          return {x:r.left-canvas.left,y:r.top-canvas.top,w:r.width,h:r.height,name:el.dataset.film}
        })
        let minMargin=100,bad=null,maxD=0,maxZ=0,maxJ=0,peakTime=0
        let last,second,settled
        for(let i=0;i<=30;i++){
          const pos=i/30
          a.seek(pos)
          samples++
          const view=a.theatre.lens?.(pos,w/h)
          if(!view) continue
          if(pos>=.5&&!settled) settled=view
          if(last) {
            const delta=view.focus.clone().sub(last.focus).length()*h/(view.height*w)
            if(second){
              const jerk=view.focus.clone().sub(last.focus).sub(last.focus.clone().sub(second.focus)).length()*h/(view.height*w)
              if(jerk>maxJ) { maxJ=jerk;peakTime=i }
            }
            maxD=Math.max(maxD,delta)
            maxZ=Math.max(maxZ,Math.abs(view.height/last.height-1))
          }
          second=last;last=view
          for(const root of [...Array.from(stage.actors.values()).map(o=>o.model.root),stage.props.root]){
            root.updateMatrixWorld(true)
            const v=root.position.clone(),m=root.matrixWorld.clone()
            root.traverseVisible(n=>{
              if(!n.isMesh||!n.geometry?.attributes.position||!n.material?.visible) return
              const attr=n.geometry.attributes.position
              m.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse).multiply(n.matrixWorld)
              const step=Math.max(1,Math.floor(attr.count/15))
              for(let j=0;j<attr.count;j+=step){
                v.fromBufferAttribute(attr,j).applyMatrix4(m)
                const x=(v.x+1)/2*w,y=(1-v.y)/2*h
                let margin=Math.min(x,w-x,y,h-y),under=null
                if(y<60)for(const ctr of controls){
                  const block=Math.max(ctr.x-x,x-ctr.x-ctr.w,ctr.y-y,y-ctr.y-ctr.h)
                  if(block<margin){margin=block;under=ctr.name}
                }
                if(margin<minMargin){minMargin=margin;bad={id:c.id,i,margin:Math.round(margin),under,x:Math.round(x),y:Math.round(y)}}
              }
            })
          }
        }
        if(bad&&minMargin<0)issues.push(bad)
        const drift=settled.focus.distanceTo(last.focus)*h/(last.height*w)
        if(c.group==='captures')drifts.push({id:c.id,drift:+(drift*100).toFixed(1)})
        if(['rivals','solos','antics'].includes(c.group)&&maxD>0)fixed.push(c.id)
        jerks.push({id:c.id,peakTime,d:+(maxD*100).toFixed(1),j:+(maxJ*100).toFixed(1),z:+(maxZ*100).toFixed(1)})
      }
    }finally{stage.paint.render=render}
    return {samples,issues:issues.sort((a,b)=>a.margin-b.margin),fixed,drifts:drifts.sort((a,b)=>b.drift-a.drift).slice(0,6),jerk:jerks.slice().sort((a,b)=>b.j-a.j).slice(0,4),zoom:jerks.sort((a,b)=>b.z-a.z).slice(0,4)}
  })
  console.log(key,JSON.stringify(stats))
  for(const {id,i} of stats.issues.slice(0,5)){
    await clip(id,i/30);await shot(id+'-'+i)
  }
  await clip('rxq-encore',.88);await shot('rook-exit')
}
