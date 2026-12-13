import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'

const report=!!process.env.REPORT
const server=await createServer({configFile:false,logLevel:'error',cacheDir:'work/ru-labels/.cache',
  server:{port:0,host:'127.0.0.1',hmr:false,watch:null},
  plugins:[{name:'test-caption',configureServer(s){
    s.middlewares.use('/proof',(_,res)=>{
      res.setHeader('Content-Type','text/html')
      res.end('<!doctype html><meta charset=utf-8><main id="game"><div id="test" style="position:relative"><div class="take detached" id="bubble"></div></div></main>')
    })
  }}]})
await server.listen()
const b=await browser()
try{
  const p=await b.newPage()
  await p.goto(server.resolvedUrls.local[0]+'proof')
  await p.evaluate(async()=>{
    for(const file of ['game','dialogs','responsive','language','team','thumbnails'])await import('/src/ui/'+file+'.css')
    const {Director}=await import('/work/writers-room/index.ts')
    const {createPosition}=await import('/work/chess/index.ts')
    const {changeLocale,pieceName,t}=await import('/src/i18n/index.ts')
    const {thumb}=await import('/src/ui/portraits.ts')
    const boards=[createPosition('bughouse'),createPosition('bughouse',518,'B')]
    const cast=boards.flatMap(b=>b.board.filter(Boolean))
    window.names=async function(style,locale,w){
      document.body.dataset.style=style
      changeLocale(locale)
      const company=new Director(boards,()=>.3,style==='festival'?'court':style)
      const test=document.getElementById('test'),el=document.getElementById('bubble')
      test.style.width=w+'px'
      const details=[]
      const show=(piece,line)=>{
        const name=t(company.actor(piece).name)
        const who=document.createElement('strong')
        const role=document.createElement('span')
        role.textContent=pieceName(piece.color,piece.role)
        who.append(name,' ',role)
        el.innerHTML=thumb(piece,style)
        el.append(who,' ',line)
        return {who,name}
      }
      const lines=locale==='ru'?['А?','К вам перешла.','Я буквально два слова!','Вы контрмарку возьмите, чтобы обратно пустили.']:
        ['Eh?','You’ve got them now.','Just two words!','Take a ticket so they’ll let you back in.']
      show(cast[0],lines[3])
      el.getBoundingClientRect()
      await document.fonts.ready
      const range=document.createRange()
      for(const line of lines)for(const piece of cast){
        const {who,name}=show(piece,line)
        let split=''
        for(const m of name.matchAll(/[\p{L}\p{M}]+/gu)){
          range.setStart(who.firstChild,m.index)
          range.setEnd(who.firstChild,m.index+m[0].length)
          const rows=new Set([...range.getClientRects()].map(r=>Math.round(r.top)))
          if(rows.size>1)split=m[0]
        }
        details.push({style,locale,name,split,line,overflow:Math.max(el.scrollWidth-el.clientWidth,who.scrollWidth-who.clientWidth,el.offsetWidth-w),height:el.offsetHeight})
      }
      return details
    }
  })
  if(process.env.CAP)await p.addStyleTag({content:'#game #bubble.take strong{max-width:'+process.env.CAP+'}'})
  let failures=0
  for(const [width,height,arena] of [[320,568,304],[390,844,390],[568,320,248],[1024,768,636],[1600,1000,856]]){
    await p.setViewportSize({width,height})
    const rows=await p.evaluate(async arena=>{
      const all=[]
      for(const style of ['court','medieval','modern','festival'])for(const lang of ['ru','en'])
        all.push(...await names(style,lang,arena))
      return all
    },arena)
    const bad=rows.filter(r=>r.split),overflow=rows.filter(r=>r.overflow>1)
    console.log(width,height,rows.length,'broken',bad.length,'overflow',overflow.length,'max height',Math.max(...rows.map(r=>r.height)),'words',[...new Set(bad.map(r=>r.split))].slice(0,14).join(' '))
    if(overflow.length)console.log('First overflow',overflow[0])
    failures+=bad.length+overflow.length
  }
  if(!report)assert.equal(failures,0)
}finally{await b.close();await server.close()}
