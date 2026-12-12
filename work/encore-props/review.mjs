// Generate review sheets with the public movement library renderer.
// Run with no arguments for the standard sheets, or pass a filename and
// a query specifying moves, times, styles, zoom, yaw, pitch, seed and width.
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdir,writeFile } from 'node:fs/promises'
const folder='work/encore-props/screens'
await mkdir(folder,{recursive:true})
const vite=await createServer({server:{host:'127.0.0.1',port:5199,hmr:false},logLevel:'error'})
await vite.listen()
let session
try {
  session=await browser()
  const p=await session.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await p.route('**/props-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await p.goto(vite.resolvedUrls.local[0]+'props-check')
  const queries=process.argv.slice(2)
  if(!queries.length)queries.push(
    'default?width=394&styles=court,medieval,modern,festival',
    'close?width=446&zoom=1.47&pitch=.17&yaw=.53&styles=court,medieval&seed=42')
  for(const request of queries) {
    const [name,query]=request.split('?')
    if(!/^[a-z0-9_-]+$/i.test(name)) throw Error('Invalid preview name')
    const result=await p.evaluate(async q=>{
      const [{Theatre},{catalogue},{clockTime},{createPosition}]=await Promise.all([
        import('/src/library/theatre.ts'),import('/src/library/catalogue.ts'),
        import('/work/choreography/index.ts'),import('/work/chess/index.ts')])
      const args=new URLSearchParams(q)
      const width=+(args.get('width')??420),height=Math.round(width*.65)
      const zoom=+(args.get('zoom')??1),yaw=+(args.get('yaw')??0),pitch=+(args.get('pitch')??0)
      const seed=+(args.get('seed')??43)
      const cues={pn:.359,pb:.352,pq:.501,np:.257,nb:.493,bn:.396,br:.58,rb:.593,rr:.748,rq:.418,
        qn:.494,qb:.373,kn:.717,kq:.494,pn1:.453,bp1:.277,nn1:.464,rp1:.413}
      const moves=(args.get('moves')??Object.keys(cues).join(',')).split(',')
      const times=args.get('times')?.split(',').map(Number)
      const styles=(args.get('styles')??'court').split(',')
      const canvas=document.createElement('canvas')
      Object.assign(canvas.style,{width:width+'px',height:height+'px'})
      document.body.replaceChildren(canvas)
      const sheet=document.createElement('canvas')
      const columns=(times?.length??1)*styles.length
      sheet.width=columns*width
      sheet.height=moves.length*(height+18)
      const g=sheet.getContext('2d')
      const preview=new Theatre(canvas,styles[0],[createPosition()],new Map())
      const audit=[], clips=catalogue()
      preview.load(clips[0],styles[0],seed)
      const {woodMap}=await import('/src/art/finish.ts')
      const wood=woodMap()
      for(let i=0;!wood.image&&i<200;i++)await new Promise(done=>setTimeout(done,25))
      if(!wood.image)throw Error('Wood texture unavailable')
      for(const [j,style] of styles.entries())for(const [i,pair] of moves.entries()){
        const id=pair[0]+'x'+pair[1]+(pair.endsWith('1')?'':'-encore')
        const clip=clips.find(c=>c.id===id)
        preview.load(clip,style,seed)
        if(zoom!==1||yaw||pitch)preview.orbit(yaw,pitch,zoom)
        for(const [k,t] of (times??[cues[pair]]).entries()) {
          preview.draw(clockTime(t,true))
          const x=((times?.length??1)*j+k)*width,y=i*(height+18)
          g.fillStyle='#1a1213'
          g.fillRect(x,y,width,height+18)
          g.drawImage(canvas,x,y,width,height)
          g.fillStyle='#ddc19a'
          g.font='12px sans-serif'
          g.fillText(style+' · '+id+' · '+clip.name+' · '+t,x+5,y+height+13)
          let count=0
          preview.stage.props.root.traverseVisible(obj=>{if(obj.isMesh)count++})
          audit.push({id,style,t,count})
        }
      }
      preview.dispose()
      return {data:sheet.toDataURL().split(',')[1],audit}
    },query)
    await writeFile(folder+'/'+name+'.png',Buffer.from(result.data,'base64'))
    const count=result.audit.filter(({count})=>count>0).length
    console.log(name,count+'/'+result.audit.length+' with props')
  }
  if(errors.length)throw errors[0]
}finally{
  await session?.close()
  await vite.close()
}
