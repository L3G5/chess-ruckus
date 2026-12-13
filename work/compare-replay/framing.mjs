// Compare the previous preset heights to the lens fitted to the performers.
// For mechanics, test the very same meshes with the draw calls suppressed.
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const home='work/compare-replay',dir=home+'/screens'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache/frame',logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const client=await browser()
mkdirSync(dir,{recursive:true})
const errors=[]
try{
  const p=await client.newPage({viewport:{width:390,height:844},locale:'ru-RU'})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.goto(url+'?clip=pxp&lang=ru&set=court&take=42')
  await p.locator('#preview').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const save=async name=>{
    await p.waitForTimeout(130)
    await p.locator('.viewfinder').screenshot({path:dir+'/'+engine+'-'+name+'.png'})
  }
  const mode=process.argv[2]||'current'
  if(mode==='pair'||mode==='before')await p.evaluate(()=>{
    const theatre=game.menu.library.theatre
    Object.defineProperty(theatre,'fitted',{get:()=>theatre.large})
  })
  if(mode==='pair'||mode==='current'){
    for(const id of ['pxp','pxp-encore','pxp-story','nxp-encore','bxp-encore','qxn-encore','p1','k0','pxr','nxn']){
      const cast=id==='nxp-encore'?'medieval':id==='qxn-encore'?'festival':id==='bxp-encore'?'modern':'court'
      await p.evaluate(({id,cast})=>{
        const l=game.menu.library
        l.style=cast
        document.querySelector('#try-style').value=cast
        l.load(l.find(id),undefined,42,true)
      },{id,cast})
      await save(id+'-'+(mode==='pair'?'old':'new'))
      if(mode==='pair'){
        const ms=await p.evaluate(()=>{
          const t=game.menu.library.theatre,start=performance.now()
          t.enlarge(true)
          return Math.round(performance.now()-start)
        })
        console.log(id,ms)
        await save(id+'-fitted')
        await p.evaluate(()=>game.menu.library.theatre.enlarge(false))
      }
    }
  }else{
    const rows=await p.evaluate(async({aspect,seed,late})=>{
      const l=game.menu.library,t=l.theatre,s=t.stage
      const {posterPose}=await import('/src/library/pace.ts')
      const Matrix4=s.camera.matrixWorld.constructor,Vector3=s.camera.position.constructor
      const point=new Vector3(),projection=new Matrix4(),matrix=new Matrix4()
      const all=[]
      if(aspect)s.width=Math.round(s.height*aspect)
      const draw=s.renderArranged
      s.renderArranged=()=>{}
      try{
        for(const style of ['court','festival','medieval','modern']){
          for(const c of l.clips.filter(c=>c.group==='captures'||!late&&c.group==='moves')){
            t.load(c,style,seed)
            let total=0,cover=0,crop=0,worst=1,h=0,tail=0
            for(let k=-1;k<=40;k++){
              const time=k<0?posterPose(c):late?.7+.3*k/40:k/40
              t.draw(time)
              projection.multiplyMatrices(s.camera.projectionMatrix,s.camera.matrixWorldInverse)
              let x=2,y=2,X=-2,Y=-2,sides=0,actorHeight=0
              function measure(root,actor){
                root.updateMatrixWorld(true)
                let lo=2,hi=-2
                root.traverseVisible(node=>{
                  if(!node.isMesh)return
                  const g=node.geometry
                  if(!g.boundingBox)g.computeBoundingBox()
                  const {min,max}=g.boundingBox
                  matrix.multiplyMatrices(projection,node.matrixWorld)
                  for(let i=0;i<8;i++){
                    point.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(matrix)
                    x=Math.min(x,point.x);X=Math.max(X,point.x)
                    y=Math.min(y,point.y);Y=Math.max(Y,point.y)
                    lo=Math.min(lo,point.y);hi=Math.max(hi,point.y)
                    if(point.y>.54&&Math.abs(point.x)>.51)sides++
                  }
                })
                if(actor)actorHeight=Math.max(actorHeight,(hi-lo)*.5)
              }
              for(const {model} of s.actors.values())measure(model.root,true)
              measure(s.props.root,false)
              const pad=Math.min(x+1,1-X,y+1,1-Y)
              if(k<0)h=actorHeight
              if(k===(late?30:37))tail=actorHeight
              worst=Math.min(worst,pad)
              if(pad<-.01)crop++
              if(sides)cover++
              total++
            }
            all.push({style,id:c.id,h,tail,worst,crop,cover,total})
          }
        }
      }finally{s.renderArranged=draw}
      return all
    },{aspect:Number(process.env.FRAME_ASPECT),seed:Number(process.env.FRAME_SEED??42),late:mode.startsWith('late')})
    writeFileSync(dir+'/'+mode+'.json',JSON.stringify(rows))
    const report=(rows,label)=>{
      const sum=k=>rows.reduce((n,x)=>n+x[k],0)
      console.log(label,rows.length,'poses',sum('total'),'average height',Math.round(sum('h')/rows.length*100),'%','cropped bounds',sum('crop'),'near upper corners',sum('cover'))
    }
    report(rows,mode)
    report(rows.filter(x=>x.id.includes('x')),'captures')
    report(rows.filter(x=>x.id.startsWith('pxp')),'pxp')
    const final=(x)=>({...x,h:x.tail})
    report(rows.filter(x=>x.id.includes('x')).map(final),'captures at .925')
    report(rows.filter(x=>x.id==='nxn-encore').map(final),'flying lesson at .925')
    report(rows.filter(x=>x.id==='nxr-encore').map(final),'drawbridge at .925')
    if(mode!=='before'){
      assert.equal(rows.filter(r=>r.crop).length,0,'Some projected boxes leave the picture')
      if(!mode.startsWith('late')&&!process.env.FRAME_ASPECT){
        assert.ok(rows.filter(r=>r.id==='nxn-encore').every(r=>r.tail>.37),'Keep the instructor in close-up')
        assert.ok(rows.filter(r=>r.id==='nxr-encore').every(r=>r.tail>.50),'Keep the key salute in close-up')
      }
      if(!mode.startsWith('late'))assert.ok(rows.filter(r=>r.id==='pxp').every(r=>r.h>.5),'Both hands should be large enough at the high five')
    }
    console.log('Worst bounds',rows.sort((a,b)=>a.worst-b.worst).slice(0,6).map(r=>[r.style,r.id,r.worst.toFixed(3)]))
  }
  assert.deepEqual(errors,[])
}finally{
  await client.close()
  await server.close()
}
