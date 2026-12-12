import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
const dir='work/perception/screens/'
mkdirSync(dir,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5315,hmr:false,watch:null},logLevel:'warn'})
await server.listen()
const b=await browser()
const cases=[
 ['1.e4','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','e4'],
 ['1.Nf3','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','Nf3'],
 ['1...e6','rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1','e6'],
 ['exd5','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','exd5'],
 ['Qxd5','rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2','Qxd5'],
 ['Bxf7','r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3','Bxf7'],
 ['Nxe5','r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3','Nxe5'],
 ['Qxh7','rnbqkbnr/pppppppp/7Q/8/8/8/PPPP1PPP/RN1BKBNR w KQkq - 0 2','Qxh7'],
 ['Nxd1','rnbqk1nr/ppppp1pp/8/8/8/8/PPPPPnPP/RNBQKBNR b KQkq - 0 1','Nxd1'],
]
const worklist=process.argv.slice(2)
try {
const p=await b.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',e=>console.log(e))
await p.goto(server.resolvedUrls.local[0])
await p.waitForFunction(()=>window.game?.time>50)
await p.waitForLoadState('networkidle')
await p.evaluate(async()=>{
 window.rules=await import('/work/chess/index.ts')
 Object.assign(window,await import('/work/choreography/index.ts'))
 window.contact=(w,h,cols,rows)=>{
  const a=document.createElement('canvas'),g=a.getContext('2d')
  a.width=w*cols;a.height=(h+22)*rows
  g.fillStyle='#281812';g.fillRect(0,0,a.width,a.height)
  g.font='14px sans-serif';g.fillStyle='#ffe4a8'
  return {shot:(c,i,j,label,crop)=>{
   const x=i*w,y=j*(h+22)
   g.fillText(label,x+4,y+16,w-9)
   g.drawImage(c,...(crop||[0,0,c.width,c.height]),x,y+22,w-1,h-1)
  }, save:()=>a.toDataURL('image/png').split(',')[1]}
 }
})
for(const id of worklist) {
 const [mobile,style,mode]=id.split('-')
 const width=mobile==='m'?390:1280,height=mobile==='m'?844:800
 await p.setViewportSize({width,height})
 await p.evaluate(style=>{game.begin({...game.options,style,speed:'normal',sound:false},new Map())},style)
 await p.waitForTimeout(200)
 const save=(img,suffix='')=>writeFileSync(dir+id+suffix+'.png',Buffer.from(img,'base64'))
 if(mode==='library') {
  await p.keyboard.press('l')
  await p.waitForSelector('#preview')
  await p.waitForTimeout(250)
  await p.screenshot({path:dir+id+'-open.png'})
  await p.locator('[data-reel=moves]').click()
  await p.locator('[data-actor=p]').click()
  await p.locator('[data-clip=p1]').click()
  await p.waitForTimeout(260)
  await p.screenshot({path:dir+id+'-pawn.png'})
  for (const [group,ids] of [['p',Array.from({length:12},(_,i)=>'p'+i)],['n',Array.from({length:12},(_,i)=>'n'+i)],['c',['pxp','pxp-encore','nxp','nxp-encore','qxp','qxp-encore','bxp','bxp-encore']]]) {
    const img=await p.evaluate(({style,ids})=>{
      const l=game.menu.library,t=l.theatre,c=document.getElementById('preview')
      l.seek(.3)
      const ticks=[.25,.40,.54,.71],s=contact(296,Math.round(c.height/c.width*296),ticks.length,ids.length)
      ids.forEach((id,j)=>{
        const clip=l.clips.find(x=>x.id===id)
        t.load(clip,style,43)
        ticks.forEach((v,i)=>{
           t.draw(v)
           s.shot(c,i,j,id+' '+clip.name+' '+v)
        })
      })
      return s.save()
    },{ids,style})
    save(img,'-'+group)
    console.log('Saved',id,group)
  }
  await p.keyboard.press('Escape')
  continue
 }
 const subset=mode==='c'?cases.slice(3):cases.slice(0,3)
 for(const [name,fen,san] of subset) {
  const img=await p.evaluate(({fen,san,style,mode})=>{
    const pos=rules.fromFen(fen,'standard','A')
    game.begin({...game.options,style,sound:false,speed:'normal'},new Map(),[pos])
    game.jobs=[];game.bots.forEach(b=>b.cancel())
    const show=game.main
    show.tick(0)
    const m=game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
    const turn=game.match.push(0,m,43)
    const capture=mode==='c',frames=capture?[.30,.415,.51,.63,.74]:[.25,.36,.46,.56,.70]
    const c=show.canvas
    const a=stage.where(m.from),z=stage.where(m.to),high=stage.where(m.to,san[0]==='N'?2.75:1.65)
    const w=capture?295:Math.ceil(Math.abs(a.x-z.x)+142)
    const h=capture?Math.round(295*stage.height/stage.width):Math.ceil(Math.abs(a.y-high.y)+73)
    const x=Math.round((a.x+z.x-w)/2),y=Math.round(Math.max(a.y,z.y)+34-h)
    const n=capture?2:12,s=contact(w,h,frames.length,n)
    stage.markers.paint({last:m})
    for(let j=0;j<n;j++) {
      const d=show.move(capture?{...turn,encore:!!j}:{...turn,routine:j},null,0)
      const label=capture?captureName(show.motion.spec):j+' '+moveName(show.motion.spec)
      frames.forEach((t,i)=>{
         show.tick(d*t)
         s.shot(c,i,j,label+' '+t,capture?undefined:[x,y,w,h])
      })
    }
    show.tick(6000)
    return s.save()
  },{fen,san,style,mode})
  save(img,'-'+name)
  console.log('Saved',id,name)
 }
}
}finally{await b.close();await server.close()}
