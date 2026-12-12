// Render each prop through the actual dialog, stage and playback clock.
// Advance to the end first to exercise direct seeking back into a gesture.
import { strict as assert } from 'node:assert'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
const folder='work/encore-props/screens'
await mkdir(folder,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5199,hmr:false},logLevel:'error'})
await server.listen()
let session
const records=[],errors=[]
try {
  session=await browser()
  for(const [width,height,style,seed] of [[1224,853,'court',43],[390,844,'modern',42]]){
    const page=await session.newPage({viewport:{width,height}})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{
      if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text())
    })
    await page.goto(server.resolvedUrls.local[0]+'?clip=qxb-encore&set='+style+'&take='+seed)
    await page.waitForSelector('#cinema #preview')
    const rows=await page.evaluate(async seed=>{
      const {clockTime}=await import('/work/choreography/timing.ts')
      const cues={pn:.359,pb:.352,pq:.501,np:.257,nb:.493,bn:.396,br:.58,rb:.593,rr:.748,rq:.418,
        qn:.494,qb:.373,kn:.717,kq:.494,pn1:.453,bp1:.277,nn1:.464,rp1:.413}
      const lib=window.game.menu.library, out=[]
      const {stage}=lib.theatre,point=stage.camera.position.clone()
      for(const [pair,beat] of Object.entries(cues)){
        const id=pair[0]+'x'+pair[1]+(pair.endsWith('1')?'':'-encore')
        lib.load(lib.find(id),undefined,seed)
        lib.pause()
        lib.seek(1)
        if(stage.props.root.visible)throw Error('Props survived the exit '+id)
        lib.seek(clockTime(beat,true))
        const bounds={id,set:lib.style,meshes:0,left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity,
          width:stage.width,height:stage.height}
        stage.props.root.traverseVisible(model=>{
          if(!model.isMesh)return
          bounds.meshes++
          const xyz=model.geometry.attributes.position
          for(let i=0;i<xyz.count;i++){
            point.fromBufferAttribute(xyz,i).applyMatrix4(model.matrixWorld)
            const {x,y}=stage.project(point)
            if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid projection '+id)
            bounds.left=Math.min(bounds.left,x)
            bounds.right=Math.max(bounds.right,x)
            bounds.top=Math.min(bounds.top,y)
            bounds.bottom=Math.max(bounds.bottom,y)
          }
        })
        out.push(bounds)
      }
      return out
    },seed)
    records.push(...rows)
    for(const id of ['qxb-encore','rxq-encore','kxn-encore','pxb-encore']){
      await page.evaluate(async ({id,seed})=>{
        const {clockTime}=await import('/work/choreography/timing.ts')
        const lib=window.game.menu.library
        lib.load(lib.find(id),undefined,seed)
        lib.pause()
        lib.seek(clockTime(id==='kxn-encore'?.721:.389,true))
      },{id,seed})
      await page.locator('#preview').screenshot({path:folder+'/'+id+'-'+style+'.png'})
    }
    await page.keyboard.press('Escape')
    await page.waitForSelector('#cinema',{state:'hidden'})
    await page.close()
  }
  await writeFile(folder+'/gallery.json',JSON.stringify(records,null,2))
  const missing=records.filter(r=>!r.meshes)
  const clipped=records.filter(r=>r.left<0||r.top<0||r.right>r.width||r.bottom>r.height)
  console.log(records.length+' rendered',missing.length+' missing',clipped.length+' clipped')
  assert.deepEqual(errors,[])
  assert.deepEqual(missing,[])
  assert.deepEqual(clipped,[])
}finally{
  await session?.close()
  await server.close()
}
