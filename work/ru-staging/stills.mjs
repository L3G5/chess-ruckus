// Adapted from ../encore/stills.mjs to exercise the third take through production samplers.
// Quick contact sheets. Arguments are MOVERS,STYLE,ELEVATION,BEARING,SEED.
// Example: node work/ru-staging/stills.mjs n,court,34,90,43 p,medieval,54,135,7
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'

const root='work/ru-staging/screens'
mkdirSync(root,{recursive:true})
const v=await createServer({configFile:false,cacheDir:'work/ru-staging/vite',server:{host:'127.0.0.1',port:5264},logLevel:'warn'})
await v.listen()
let b
try {
  b=await browser()
  const p=await b.newPage()
  p.on('pageerror',e=>console.log(e))
  p.on('console',msg=>{ if(msg.type()==='log')console.log(msg.text()) })
  await p.route('**/contact-sheet',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await p.goto(v.resolvedUrls.local[0]+'contact-sheet')
  for(const arg of process.argv.slice(2)) {
    const [roles,style='court',elev='34',dir='90',seed='43']=arg.split(',')
    if(roles==='check'){
      const params = new URLSearchParams()
      for(const word of ['--'+style,'--elevation='+elev,'--sweep',...seed.split('+')]) params.append('arg',word)
      await p.evaluate(async search=>{await import('/work/ru-staging/check.ts?'+search)},params.toString())
      continue
    }
    for (const role of roles) {
      const data=await p.evaluate(async ({role,style,elev,dir,seed})=>{
        const [{Stage}, {Vector3}, {sampleMove, sampleVictim}, {boardY}]=await Promise.all([
          import('/src/art/stage.ts'), import('/node_modules/three/build/three.module.js'),
          import('/work/choreography/index.ts'), import('/src/art/table.ts')])
        const w=181,h=173, canvas=document.createElement('canvas')
        Object.assign(canvas.style,{width:w+'px',height:h+'px'})
        document.body.replaceChildren(canvas)
        const stage=new Stage(canvas,false,style)
        stage.renderer.shadowMap.enabled=false
        stage.table.labels.visible=false
        const sheet=document.createElement('canvas')
        const frames=[.253,.358,.447,.493,.544,.593,.647,.729]
        sheet.width=w*frames.length
        sheet.height=h*5
        const g=sheet.getContext('2d')
        const bearing=Number(dir)*Math.PI/180
        const other=bearing>0?bearing-Math.PI:bearing+Math.PI
        const axis=new Vector3(Math.sin(bearing),0,Math.cos(bearing))
        const side=new Vector3(axis.z,0,-axis.x)
        const distance=role==='n'?Math.sqrt(5):['p','b'].includes(role)?Math.SQRT2:1
        const a=stage.put({id:'A:g1',color:'w',role},27,new Map()).model
        stage.draw(0)
        await new Promise(resolve=>setTimeout(resolve,340))
        for (const [row,captured] of [...'pnbrq'].entries()) {
          const b=stage.put({id:'A:b8',color:'b',role:captured},28,new Map()).model
          const spec={interlude:true,role,captured,distance,seed:Number(seed)}
          for(const [col,t] of frames.entries()) {
            const mover=sampleMove(spec,t),target=sampleVictim(spec,t)
            const leap=role==='n'||(role==='b'&&captured==='r')
            const focus=new Vector3(0,boardY+(leap?1.14:.61),0)
            const at=axis.clone().multiplyScalar(distance*(mover.advance-1))
            focus.addScaledVector(at,.46)
            stage.closeup(focus,leap?3.82:3.12,Number(elev)*Math.PI/180,0)
            stage.draw(0,model=>{
              const victim=model===b
              const pose=victim?target:mover
              const pos=victim?new Vector3():at
              pos.y=boardY
              pos.addScaledVector(side,pose.side*(victim?-1:1))
              return {pose,at:pos,bearing:victim?other:bearing,reveal:1}
            },{spec,t,lead:a.piece.id,victim:b.piece.id})
            g.drawImage(canvas,col*w,row*h)
            g.fillRect(col*w,row*h,1,h)
            g.fillRect(col*w,row*h,w,1)
          }
        }
        stage.dispose()
        return sheet.toDataURL().split(',')[1]
      },{role,style,elev,dir,seed})
      const path=root+'/'+[role,style,elev,dir,seed].join('-')+'.png'
      writeFileSync(path,Buffer.from(data,'base64'))
      console.log(path)
    }
  }
}finally{
  await b?.close()
  await v.close()
}
