/** Sweep the actual articulated meshes at the default theatre angle. Compare
 * knight vertices with an upright 1.365-square royal piece on each adjacent
 * square along the L. A negative gap flags possible overlap for inspection.
 * Run with one or more seeds. */
import { start, go } from '../critic-library/start.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const screens='work/movement-variety/screens/'
mkdirSync(screens,{recursive:true})
const seeds=process.argv.slice(2).map(Number)
await start(async page=>{
  await go(page,{antics:true})
  await page.keyboard.press('l')
  await page.waitForSelector('#preview')
  for(const seed of seeds.length ? seeds : [43]) {
    for(const style of ['court','festival','modern','medieval']) {
      const results=await page.evaluate(async ({style, seed})=>{
        const l=game.menu.library, t=l.theatre, stage=t.stage
        const {center}=await import('/src/art/stage.ts')
        const {camera}=stage, projected=camera.projectionMatrix.clone(), narrow=projected.clone()
        const render=stage.paint.render
        stage.paint.render=()=>{}
        const frame=camera.position.clone(), floor=center(0).y
        const out={clip:{},foot:{},jump:{}}
        function worst(group,id,d,tick) {
          if(!group[id]||d<group[id].margin) group[id]={margin:+d.toFixed(4),tick:+tick.toFixed(3)}
        }
        try {
          for(const clip of l.clips.filter(c=>/^[pnbrqk]\d+$/.test(c.id))){
            t.load(clip,style,seed)
            const {lead}=t.cast
            const model=stage.actors.get(lead.id).model
            const jump=clip.role==='n'
            // Two adjacent files in the example c4-e5.
            const a=center(27), b=center(35)
            stage.width=633
            stage.height=310
            for(let i=0;i<=48;i++) {
              const tick=i/48
              stage.width=275
              stage.height=164
              t.draw(tick)
              narrow.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
              stage.width=633
              stage.height=310
              t.draw(tick)
              projected.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
              for(const obj of [model.root, stage.props.root]){
                const key=clip.id+(obj===model.root?'':'-prop')
                obj.updateMatrixWorld(true)
                obj.traverseVisible(mesh=>{
                  if(!mesh.isMesh)return
                  const g=mesh.geometry
                  if(!g.boundingBox)g.computeBoundingBox()
                  const {min,max}=g.boundingBox
                  let inspect=jump
                  for(let j=0;j<8&&!inspect;j++){
                    frame.set(j&1?max.x:min.x,j&2?max.y:min.y,j&4?max.z:min.z).applyMatrix4(mesh.matrixWorld)
                    if(frame.y<floor-.001)inspect=true
                    for(const projection of [narrow, projected]){
                      const test=frame.clone().applyMatrix4(projection)
                      if(Math.max(Math.abs(test.x),Math.abs(test.y))>.98)inspect=true
                    }
                  }
                  if(!inspect)return
                  // Test actual vertices whenever the bounding box cannot guarantee clearance.
                  const v=g.attributes.position
                  const temp=frame.clone()
                  let bottom=Infinity,border=Infinity,phone=Infinity,gap=Infinity
                  for(let j=0;j<v.count;j++){
                    frame.fromBufferAttribute(v,j).applyMatrix4(mesh.matrixWorld)
                    const y=frame.y-floor
                    bottom=Math.min(bottom,y)
                    if(jump && y<1.65){
                      const r=y<.26?.38:y<1.12?.265:.112
                      const x=frame.x-a.x, z=Math.min(Math.abs(frame.z-a.z),Math.abs(frame.z-b.z))
                      const sep=Math.max(y-1.365,Math.sqrt(x*x+z*z)-r)
                      gap=Math.min(gap,sep)
                    }
                    temp.copy(frame).applyMatrix4(narrow)
                    phone=Math.min(phone,1-Math.max(Math.abs(temp.x),Math.abs(temp.y)))
                    frame.applyMatrix4(projected)
                    border=Math.min(border,1-Math.max(Math.abs(frame.x),Math.abs(frame.y)))
                  }
                  if(bottom<-.001)worst(out.foot,key,bottom,tick)
                  if(border<.015)worst(out.clip,key,border,tick)
                  if(phone<.015)worst(out.clip,key+'-phone',phone,tick)
                  if(gap<Infinity)worst(out.jump,key,gap,tick)
                })
              }
            }
          }
        } finally {stage.paint.render=render;stage.resize()}
        return out
      },{style,seed})
      const issues=Object.entries(results).flatMap(([kind,group])=>Object.entries(group)
        .filter(([,entry])=>entry.margin<0).map(([id,entry])=>({kind,id,...entry})))
      console.log(style,seed,'minimum knight margin',Math.min(...Object.values(results.jump).map(row=>row.margin)),
        'potential intersections',JSON.stringify(issues))
      writeFileSync(screens+style+'-'+seed+'-bounds.json',JSON.stringify(results,null,2))
    }
  }
})
