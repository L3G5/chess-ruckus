// Run from the repository root. Uses the live Three.js renderer and encodes
// once from its uncompressed canvases, never from an existing WebP.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const out='work/ru-identity/'
await mkdir(out+'screens',{recursive:true})
const v=await createServer({cacheDir:out+'vite',server:{host:'127.0.0.1',port:5263,hmr:false},logLevel:'warn'})
await v.listen()
const b=await browser()
try{
  const page=await b.newPage({viewport:{width:1568,height:460}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.goto(v.resolvedUrls.local[0]+'work/art/atlas.html')
  await page.waitForFunction(()=>typeof window.makeAtlas==='function')
  const result=await page.evaluate(async()=>{
    const {portraitIndex}=await import('/src/ui/portraits.ts')
    const {createPosition}=await import('/work/chess/index.ts')
    const {sets}=await import('/src/ui/panels.ts')
    const styles=Object.keys(sets)
    const board=createPosition().board
    const cast=[board.find(p=>p?.role==='q'&&p.color==='b'),board.find(p=>p?.role==='k'&&p.color==='w')]
    const size=192
    const row=()=>{
      const c=document.createElement('canvas')
      c.width=size*styles.length*cast.length
      c.height=size
      return c.getContext('2d',{willReadFrequently:true})
    }
    const sprite=row(),current=row(),order=[]
    for(const style of styles){
      await window.makeAtlas(style,'A')
      const raw=document.querySelector('canvas')
      if(raw.width!==8*size||raw.height!==4*size)throw Error('Atlas tile dimensions changed')
      const old=new Image()
      old.src='/art/'+style+'.webp'
      await old.decode()
      for(const p of cast){
        const tile=portraitIndex(p)
        const coords=[tile%8*size,Math.floor(tile/8)*size,size,size,order.length*size,0,size,size]
        sprite.drawImage(raw,...coords)
        current.drawImage(old,...coords)
        order.push(style+' '+p.color+p.role+' '+p.id)
      }
    }
    // Choose the highest quality below the transfer budget on this renderer.
    let url,quality,bytes
    for(const q of [.94,.93,.92,.91,.90,.89,.88,.87,.86,.85]){
      url=sprite.canvas.toDataURL('image/webp',q)
      quality=q
      bytes=atob(url.split(',')[1]).length
      if(bytes<=55000)break
    }
    const final=new Image()
    final.src=url
    await final.decode()
    const actual=row()
    actual.drawImage(final,0,0)
    const stats=order.map((name,i)=>{
      const area=[i*size,0,size,size]
      const a=current.getImageData(...area).data, z=actual.getImageData(...area).data
      let foreground=0,alphaChanges=0,delta=0
      for(let p=0;p<a.length;p+=4){
        if(a[p+3]!==z[p+3])alphaChanges++
        if(a[p+3]<128)continue
        foreground++
        for(let k=0;k<3;k++)delta+=Math.abs(a[p+k]-z[p+k])
      }
      return {name,foreground,alphaChanges,meanRGB:+(delta/(3*foreground)).toFixed(3)}
    })
    document.body.style.cssText='margin:16px;background:#24252e;color:#fff;font:14px sans-serif'
    document.body.replaceChildren()
    for(const [label,img] of [['Current full sheets',current.canvas],['Single chooser strip',final]]){
      const div=document.createElement('div')
      div.textContent=label
      document.body.append(div,img)
    }
    return {url,quality,bytes,stats,styles,dimensions:[final.width,final.height]}
  })
  await page.screenshot({path:out+'screens/sets-comparison.png'})
  const {url,...info}=result
  console.log(JSON.stringify(info,null,2))
  assert.deepEqual(info.styles,['court','medieval','modern','festival'])
  assert.deepEqual(info.dimensions,[1536,192])
  assert.match(url,/^data:image\/webp;base64,/)
  assert.ok(info.bytes<=55000)
  assert.ok(info.stats.every(s=>s.foreground>3000&&s.foreground<28000&&s.alphaChanges===0&&s.meanRGB<7))
  if(errors.length)throw new AggregateError(errors)
  await writeFile(out+'sets.webp',Buffer.from(url.split(',')[1],'base64'))
}finally{await b.close();await v.close()}
