import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const base = 'work/critic-wide-moves'
for (const d of ['screens','.cache']) mkdirSync(base+'/'+d,{recursive:true})
const server=await createServer({root:process.env.SOURCE,configFile:false,cacheDir:resolve(base+'/.cache/vite'+(process.env.RUN??'')),logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false}})
let b
try {
  await server.listen()
  const url='http://127.0.0.1:'+server.httpServer.address().port
  b=await browser(['--enable-unsafe-swiftshader'])
  const page=await b.newPage({viewport:{width:390,height:844}})
  page.on('pageerror',err=>console.error(err))
  await page.route('**/test',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}))
  await page.goto(url+'/test')
  await page.evaluate(async()=>{
    const [{Show},{Match},{defaults},{center,playAngle},{moveName},{Theatre},{catalogue},{createPosition}]=await Promise.all([
      import('/src/art/show.ts'),import('/src/game/match.ts'),import('/src/game/options.ts'),import('/src/art/stage.ts'),
      import('/work/choreography/index.ts'),import('/src/library/theatre.ts'),import('/src/library/catalogue.ts'),import('/work/chess/index.ts')])
    const canvas=document.body.appendChild(document.createElement('canvas'))
    const show=new Show(canvas,{move(){},stop(){}}), stage=show.stage
    const sizes={phone:[390,400,92],wide:[680,620,144],zoom:[390,400,174],theatre:[590,388,194]}
    const line=['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','a2a4','d7d6','a1a3','g8f6','d1e2','h7h6','e1f1']
    const square=s=>s.charCodeAt(0)-97+8*(Number(s[1])-1)
    let theatre
    window.draw=async({mode,seed,role,style,seat,times,ids,wall,live,roomy})=>{
      if(roomy)sizes.phone[2]=128
      const [w,h,tw]=sizes[mode],th=tw,gutter=55
      const sheet=document.createElement('canvas')
      sheet.width=gutter+tw*times.length; sheet.height=th*ids.length+20
      const ctx=sheet.getContext('2d')
      ctx.fillStyle='#241e29';ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='#ecd3aa';ctx.font='bold 12px sans-serif';ctx.fillText(role+'  '+seed,5,15)
      for(const [i,t] of times.entries())ctx.fillText((100*t).toFixed(0)+'%',gutter+tw*i+tw/2-10,15)
      canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
      const opts={...defaults(),style,side:seat,speed:'normal',zoomMoves:mode==='zoom',autoZoom:false,antics:true}
      const game=new Match(opts)
      for(const item of line) {
        const move=game.legal.find(m=>m.from===square(item)&&m.to===square(item.slice(2)))
        if(!move)throw Error('illegal '+item)
        game.push(0,move,seed)
      }
      const example=game.turns.find(t=>t.result.piece.color==='w'&&t.result.piece.role===role)
      const stats=[],full=[]
      for(const [row,variant] of ids.entries()){
        const turn={...example,routine:variant,seed},piece=turn.result.piece,id=piece.id
        let duration
        if(mode==='theatre'){
          if(!theatre)theatre=new Theatre(stage,style,[createPosition()],new Map())
          theatre.load(catalogue().find(c=>c.id===role+variant),style,seed)
          theatre.enlarge(true)
          duration=theatre.duration
        }else{
          show.clear(turn.before,opts,new Map())
          stage.orient(seat==='w'?0:Math.PI,playAngle(style))
          duration=show.move(turn,null,0)
        }
        const record={role,variant,seed,duration,name:moveName({role,variant,seed}),move:turn.result.move,frames:[]}
        stats.push(record)
        ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif'
        ctx.fillText(role+variant,6,20+row*th+th/2-6)
        ctx.fillStyle='#ecd3aa';ctx.font='12px sans-serif'
        ctx.fillText(duration,6,20+row*th+th/2+11)
        let start
        record.drawTimes=[]
        const frameAt=async()=>new Promise(requestAnimationFrame)
        if(live){
          if(mode!=='theatre'&&row===0){
            show.tick(duration*.33)
            canvas.toDataURL()
            show.clear(turn.before,opts,new Map())
            stage.orient(seat==='w'?0:Math.PI,playAngle(style))
            show.move(turn,null,0)
          }
          start=await frameAt()
        }
        const liveDraw=async deadline=>{
          while(true) {
            const elapsed=await frameAt()-start
            if(elapsed>=duration)return null
            record.drawTimes.push(elapsed)
            if(mode==='theatre')theatre.draw(elapsed/duration)
            else show.tick(elapsed)
            if(elapsed>=deadline)return elapsed/duration
          }
        }
        for(const [col,mark] of times.entries()){
          const t=live?await liveDraw(duration*mark):mark
          if(t===null)continue
          if(!live){
            if(mode==='theatre')theatre.draw(t)
            else show.tick(t*duration)
          }
          let loc={x:w/2,y:h/2}
          if(mode!=='theatre'){
            const actor=stage.actors.get(id).model, at=actor.root.position.clone()
            const locOf=obj=>stage.project(obj.getWorldPosition(at.clone()))
            const frame={t,root:stage.project(at),head:locOf(actor.head),left:locOf(actor.handAnchor(-1)),right:locOf(actor.handAnchor(1)),props:stage.props.root.visible}
            record.frames.push(frame)
            loc={x:(frame.root.x+frame.head.x)/2,y:(frame.root.y+frame.head.y)/2}
          }
          const x=tw*col+gutter,y=20+th*row
          const sw=mode==='theatre'?h:mode==='zoom'?w:tw,sh=sw
          if(mode==='zoom')loc={x:w/2,y:h/2}
          const sx=Math.round(loc.x-sw/2),sy=Math.round(loc.y-sh/2)
          ctx.drawImage(canvas,sx,sy,sw,sh,x,y,tw,th)
          ctx.fillStyle='#281a21';ctx.fillRect(x,y,tw,1);ctx.fillRect(x,y,1,th)
          if(live){
            ctx.fillStyle='#281a21'
            ctx.fillRect(x+1,y+th-14,36,14)
            ctx.fillStyle='#fff'
            ctx.fillText(Math.round(t*duration),x+3,y+th-3)
          }
          if(wall&&[1,3,5].includes(col)&&wall.includes(role+variant))full.push([role+variant+'-'+col,canvas.toDataURL().split(',')[1]])
        }
        if(live){
          await liveDraw(duration)
          if(mode==='theatre')theatre.draw(1)
          else show.tick(duration)
        }
      }
      return {sheet:sheet.toDataURL().split(',')[1],stats,full}
    }
    window.finish=()=>{theatre?.dispose();show.dispose()}
  })
  const styles=(process.env.STYLES??'court').split(',')
  const times=(process.env.TIMES??'.11,.23,.34,.45,.56,.67,.78,.88').split(',').map(Number)
  const ids=(process.env.IDS??'0,1,2,3,4,5,6,7,8,9,10,11').split(',').map(Number)
  const seat=process.env.SEAT??'w',seed=Number(process.env.SEED??'43'),wall=process.env.FULL?.split(',')
  for(const mode of (process.env.MODES??'phone,wide,theatre').split(','))for(const style of styles)for(const role of (process.env.ROLES??'brnqk')){
    await page.setViewportSize(mode==='phone'||mode==='zoom'?{width:390,height:844}:{width:1280,height:820})
    const {sheet,stats,full}=await page.evaluate(opts=>window.draw(opts),{style,mode,seed,role,seat,times,ids,wall,live:!!process.env.LIVE,roomy:!!process.env.ROOMY})
    const path=[mode,style,role,seat,seed,process.env.TAG].filter(Boolean).join('-')
    writeFileSync(base+'/screens/'+path+'.png',Buffer.from(sheet,'base64'))
    writeFileSync(base+'/.cache/'+path+'.json',JSON.stringify(stats))
    for(const [id,png] of full)writeFileSync(base+'/screens/'+path+'-'+id+'.png',Buffer.from(png,'base64'))
    console.log(path,new Date().toISOString())
  }
  await page.evaluate(()=>window.finish())
}finally{
  await b?.close();await server.close()
}
