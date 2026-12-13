import {start,go,dest} from './start.mjs'
import {writeFileSync} from 'node:fs'
await start(async p=>{
 await go(p,{cheeky:true,language:true,frequency:'often'})
 await p.keyboard.press('l')
 await p.waitForSelector('#preview')
 const large=process.argv.includes('--large')
 const wings=Number(process.argv.find(a=>a.startsWith('--wings='))?.slice(8))
 const group=process.argv.find(a=>a.startsWith('--group='))?.slice(8)
 const seeds=process.argv.slice(2).filter(arg=>!arg.startsWith('--')).map(Number)
 for (const seed of seeds.length?seeds:[43])
 for(const style of ['court','modern','medieval','festival']){
   const findings=await p.evaluate(async ({style,seed,large,group,wings})=>{
      const l=game.menu.library,t=l.theatre,s=t.stage
      const Vector3=s.camera.position.constructor, Matrix4=s.camera.projectionMatrix.constructor
      const projected=new Matrix4(),point=new Vector3()
      const results={}
      const {sequenceFor}=await import('/src/library/stories.ts')
      const {isDelivery}=await import('/work/russian-comedy/deliveries.ts')
      const {clubBits}=await import('/work/ru-club/index.ts')
      const render=s.paint.render.bind(s.paint)
      s.paint.render=()=>{}
      try{
       if(large)t.enlarge(true)
       const samples=large?61:30
       for(const clip of l.clips) {
         if(group&&(group==='chorus'?clip.ensemble===undefined:group==='couriers'?!isDelivery(clip.table):group==='club'?!Object.hasOwn(clubBits,clip.table):group==='interludes'?!clip.interlude:group==='variants'?!clip.specialPlay:group==='finales'?!clip.finale:clip.group!==group))continue
         let turn
         if(group==='chorus'&&Number.isInteger(wings)){
           const position=structuredClone(game.match.initial[0])
           const role=['p','n','b','r','q','k'][seed%6]
           const lead=position.board.find(p=>p?.role===role&&p.color==='w')
           const king=position.board.find(p=>p?.role==='k'&&p.color==='b')
           const extras=['k','p','n','q'].map(r=>position.board.find(p=>p?.role===r&&p!==lead&&p.color==='w')).filter(Boolean)
           position.board=position.board.map(p=>[lead,king,...extras.slice(0,wings)].includes(p)?p:null)
           position.turn='b'
           turn={result:{piece:lead,move:{to:position.board.indexOf(lead)},position}}
         }
         t.load(clip,style,seed,turn,sequenceFor(clip,{...game.options,style},seed,undefined,seed))
         for(let i=0;i<=samples;i++) {
           const tick=i/samples
           t.draw(tick)
           s.scene.updateMatrixWorld(true)
           for(const test of ['desktop','phone']) {
             s.width=test==='desktop'?(large?1366:633):(large?358:275)
             s.height=test==='desktop'?(large?606:310):(large?595:164)
             t.draw(tick)
             const props=[s.props.root,s.street.root,s.ensemble.root,t.stories.props.root,t.stories.solo.root,t.stories.trio.root,t.stories.finale.root,t.stories.special.root]
             for(const root of [...Array.from(s.actors.values(),a=>a.model.root),...props]){
              const prop=props.includes(root)
              if(prop)root.updateMatrixWorld(true)
              root.traverseVisible(mesh=>{
               if(!mesh.isMesh)return
               const g=mesh.geometry
               if(!g.boundingBox)g.computeBoundingBox()
               const {min,max}=g.boundingBox
               projected.multiplyMatrices(s.camera.projectionMatrix,s.camera.matrixWorldInverse).multiply(mesh.matrixWorld)
               let hit=false
               for(let a=0;a<8;a++) {
                  point.set(a&1?max.x:min.x,a&2?max.y:min.y,a&4?max.z:min.z).applyMatrix4(projected)
                  if(Math.max(Math.abs(point.x),Math.abs(point.y))>1.01)hit=true
               }
               if(!hit)return
               const key=clip.id+'/'+test+'/'+(prop?'prop':'actor')
               let value=results[key]?.overflow??.01
               for(let a=0;a<g.attributes.position.count;a++){
                 point.fromBufferAttribute(g.attributes.position,a).applyMatrix4(projected)
                 const over=Math.max(Math.abs(point.x),Math.abs(point.y))-1
                 if(over>value){
                   results[key]={overflow:+over.toFixed(3),x:+point.x.toFixed(2),y:+point.y.toFixed(2),tick:+tick.toFixed(3)}
                   value=over
                 }
               }
              })
             }
           }
         }
       }
      } finally {s.paint.render=render;s.resize()}
      return results
   },{style,seed,large,group,wings})
   console.log(seed,style,'geometric clipping',Object.keys(findings).length,Object.entries(findings).sort((a,b)=>b[1].overflow-a[1].overflow).slice(0,14))
   writeFileSync(dest+(group?group+'-':'')+(large?'large-':'')+seed+"-"+style+'-clipping.json',JSON.stringify(findings,null,2))
 }
})
