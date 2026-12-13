// A local multi-profile test. Never print navigation, invitations or connection details.
import {systemBrowser} from '../qa/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {chromium} from 'playwright'

const dir=fileURLToPath(new URL('.',import.meta.url))
mkdirSync(dir+'screens/tmp',{recursive:true})
process.env.TMPDIR=dir+'screens/tmp'
const mode=process.argv[2]??'classic'
const frequency=process.argv[3]??'normal'
assert.ok(['classic','team','four'].includes(mode))
assert.ok(['off','rare','normal','often'].includes(frequency))
const total=mode==='four'?4:2
const fixed = process.env.FIXED==='1'
const strict = process.env.STRICT==='1'
const fixture=[1582900344,1781966249,838851772,450035287,1333196980,683553631,181679515,211916322,91,97,102,178]
const variant=mode+'-'+frequency+(process.env.RUCKUS_ROOT?'-alternate':'')
const prefix=dir+'screens/'+variant+(fixed?'-fixed':'')
const start=Date.now()
const log=(...values)=>console.log(Math.round((Date.now()-start)/1000),...values)
const click=(p,s)=>p.locator(s).click()
const nav=(p,s)=>click(p,'nav [data-do="'+s+'"]')
const dialog=(p,s)=>click(p,'dialog [data-do="'+s+'"]')
const tab=(p,s)=>click(p,'dialog [data-tab="'+s+'"]')
const field=(p,k,v)=>click(p,'dialog [data-field="'+k+'"][data-value="'+v+'"]')
const waitFor=(p,s,re)=>p.locator(s).filter({hasText:re}).waitFor({state:'attached'})
const group=(ps,fn)=>Promise.all(ps.map(fn))
const quiet=p=>p.waitForFunction(()=>!game.paused&&!game.main.busy&&!game.partner?.busy&&!game.openingAt&&!game.voice.current&&game.voice.cooldown<=game.time)
const options=p=>p.evaluate(()=>{
  const {frequency,language,cheeky,antics,style,speed,autoZoom,slowCaptures,zoomMoves,zoomAntics}=game.options
  return {frequency,language,cheeky,antics,style,speed,autoZoom,slowCaptures,zoomMoves,zoomAntics}
})
async function setup(p,host) {
  await nav(p,'new')
  await field(p,'players','online')
  await field(p,'access',host?'wifi':'join')
  if(host&&mode!=='classic'){
    await field(p,'variant','bughouse')
    await field(p,'lineup',mode)
    if(mode==='team')await field(p,'level','casual')
  }
  if(frequency!=='normal'){
    await tab(p,'comedy')
    await field(p,'frequency',frequency)
    await tab(p,'match')
  }
}
async function copy(p){
  await dialog(p,'pair-copy')
  return p.evaluate(()=>{const saved=window.clipCopy;window.clipCopy='';return saved})
}
async function join(host,p,n,reload=false){
  await dialog(host,'pair')
  await host.locator('.pairing[data-step=offer]').waitFor()
  if(!reload){
    await setup(p,false)
    await p.locator('#join-code').fill(await copy(host))
    await waitFor(p,'dialog [data-do=apply]',/Reply to host|Ответить ведущему/)
    await dialog(p,'apply')
  }else{
    await dialog(p,'apply')
    await p.locator('.pairing[data-step=paste]').waitFor()
    await p.locator('#pair-input').fill(await copy(host))
    await dialog(p,'pair-submit')
  }
  await p.locator('.pairing[data-step=answer]').waitFor()
  await host.locator('#pair-input').fill(await copy(p))
  await dialog(host,'pair-submit')
  await waitFor(host,'.room-title span',n+' / '+total)
  if(!reload)await waitFor(p,'.room-title span',n+' / '+total)
}
async function aim(p,to) {
  // Use the same accessible board control as a person playing with a keyboard.
  const board=p.locator('#board')
  await board.focus()
  const side=await p.locator('#player').getAttribute('data-color')
  for(let i=0;i<35;i++){
    const desc=await board.getAttribute('aria-label')
    const sq=desc.match(/([a-h][1-8]),/)?.[1]
    if(sq===to)return desc
    const df=sq?to.charCodeAt(0)-sq.charCodeAt(0):1
    const dr=sq?to[1]-sq[1]:0
    const delta=(df||dr)*(side==='w'?1:-1)
    await p.keyboard.press(df?delta>0?'ArrowRight':'ArrowLeft':delta>0?'ArrowUp':'ArrowDown')
    if(desc===await board.getAttribute('aria-label'))await p.waitForTimeout(100)
  }
  throw new Error()
}
async function move(p,from,to){
  await p.waitForFunction(()=>game.match.playersTurn&&!game.main.busy&&!game.paused)
  if(from==='P@')await p.locator('#my-pocket [data-drop="0"]').click()
  else{
    await aim(p,from)
    await p.keyboard.press('Enter')
  }
  await p.locator('.picked').first().waitFor()
  assert.match(await aim(p,to),/legal destination|можно ходить/)
  await p.keyboard.press('Enter')
}
const capture=p=>p.evaluate(()=>{
  const line=r=>[r.name,r.text]
  const turns=game.match.turns.map(turn=>{
    const {board,seed,routine,ensemble,encore,interlude,scene,remarks,reaction,result}=turn
    const st=scene?.stunt
    return {board,san:result.san,seed,routine,ensemble,encore,interlude,
      serial:scene?.serial?.id,personal:scene?.personal?.name,flirt:scene?.flirt,
      exchange:scene?.exchange?.key,chorus:scene?.chorus,
      planned:scene?.lines.map(l=>[game.director.actor(l.speaker).name,l.text]),
      stunt:st&&[st.kind,st.actor.id,st.target.id],reaction,
      heard:remarks?.map(line)}
  })
  return {turns,prologue:game.voice.archive.filter(r=>r.move===0).map(line),captions:window.captions}
})
const raw=async(ps,label)=>{
  const data=await group(ps,capture)
  writeFileSync(prefix+'-'+label+'.json',JSON.stringify(data,null,2))
  return data
}
async function moves(p){
  if(!await p.locator('dialog.moves[open]').count())await nav(p,'moves')
  await tab(p,'moves')
  const buttons=await p.locator('[data-replay]').evaluateAll(bs=>bs.map(b=>[b.dataset.replay,b.dataset.part??'',b.textContent.trim()]))
  await tab(p,'banter')
  const banter=await p.locator('.voices').innerText()
  const extras=await p.locator('.voices [data-replay]').evaluateAll(bs=>bs.map(b=>[b.dataset.replay,b.dataset.part??'']))
  await tab(p,'moves')
  return {buttons,banter,extras}
}
async function replay(p,index,part=''){
  const b=p.locator('[data-replay="'+index+'"]'+(part?'[data-part="'+part+'"]':':not([data-part])'))
  if(!await b.count()){
    if(!part)return null
    // Spoken reactions have a button in Banter. Silent ones live next to the move.
    await tab(p,'banter')
    if(!await b.count()){await tab(p,'moves');return null}
  }
  await b.click()
  const billing=p.locator('#billing')
  await billing.waitFor({state:'attached'})
  const subtitles=()=>p.locator('#exchange p').allTextContents()
  const info={title:await billing.textContent(),captions:await subtitles()}
  if(await p.locator('html').getAttribute('lang')==='ru'&&info.captions.length){
    await click(p,'[data-film=locale]')
    info.english=await subtitles()
    await click(p,'[data-film=locale]')
  }
  await dialog(p,'moves')
  await p.locator('dialog.moves').waitFor()
  await tab(p,'moves')
  return info
}
async function inspect(ps,tag,indexes){
  const menu=await group(ps,moves)
  writeFileSync(prefix+'-'+tag+'-menus.json',JSON.stringify(menu,null,2))
  const links=new Map(indexes.map(entry=>[entry.join('/'),entry]))
  for(const m of menu)for(const [index,part] of m.extras){
    if(part)links.set(index+'/'+part,[Number(index),part])
  }
  for(const [index,part] of links.values()) {
    const clips=await group(ps,p=>replay(p,index,part))
    menu.forEach((m,i)=>m[index+'-'+(part??'main')]=clips[i])
    log(tag,index,part??'main',JSON.stringify(clips))
  }
  writeFileSync(prefix+'-'+tag+'-menus.json',JSON.stringify(menu,null,2))
  await group(ps,p=>click(p,'dialog footer [data-do=cancel]'))
  return menu
}
async function restore(ps) {
  const [h,g]=ps
  await g.reload({waitUntil:'commit'})
  await waitFor(g,'dialog [data-do=apply]',/Вернуться|Rejoin/)
  if(!await h.locator('dialog[open].room').count())await nav(h,'room')
  await waitFor(h,'.room-title span','1 / 2')
  await join(h,g,2,true)
  await group(ps,async p=>{
    if(await p.locator('dialog[open].room').count())await click(p,'dialog footer [data-do=cancel]')
    await p.waitForFunction(()=>game.match.online&&!game.match.disconnected&&!game.paused)
  })
}
const baseMoves=['e2e4','d7d5','e4d5','d8d5','a2a4','a7a5','b2b4','b7b5','h2h4','h7h5','g2g4','g7g5']
async function run(ps,bySeat){
  const seats=Object.keys(bySeat)
  if(fixed) {
    // Only choose the host's move seeds. Each client still runs its director independently.
    await ps[0].evaluate(seeds=>{
      const record=game.room.record
      const original=record.push.bind(record)
      record.push=(b,m,seed)=>original(b,m,seed??seeds[record.turns.length])
    },fixture)
  }
  const prefs=await group(ps,options)
  for(const pref of prefs)assert.deepEqual(pref,prefs[0])
  log(seats,prefs[0])
  await group(ps,quiet)
  log('opening',JSON.stringify((await raw(ps,'opening')).map(x=>x.prologue)))
  const half=mode==='team'?1:mode==='four'?4:Number(process.env.PLIES??8)
  for(const [ply,uci] of baseMoves.slice(0,half).entries()){
    const who=bySeat[ply%2?'Ab':'Aw']
    await move(who,uci.slice(0,2),uci.slice(2))
    await group(ps,p=>p.waitForFunction(n=>game.match.moves(0).length>=n,ply+1))
    await group(ps,quiet)
    const row=(await raw(ps,'live')).map(d=>d.turns.filter(t=>t.board===0)[ply])
    const mechanical=({board,san,seed,ensemble,encore,interlude})=>({board,san,seed,ensemble,encore,interlude})
    if(fixed&&mode!=='team')assert.equal(row[0].seed,fixture[ply])
    for(const turn of row)assert.deepEqual(mechanical(turn),mechanical(row[0]))
    log(row[0].san,JSON.stringify(row.map(t=>({routine:t.routine,stunt:t.stunt,reaction:t.reaction,heard:t.heard}))))
  }
  if(mode==='four'&&process.env.BOTH==='1'){
    const second=['e2e4','P@d5','e4d5','d7d6','P@e5','d6e5']
    for(const [ply,uci] of second.entries()){
      await move(bySeat[ply%2?'Bb':'Bw'],uci.slice(0,2),uci.slice(2))
      await group(ps,p=>p.waitForFunction(n=>game.match.moves(1).length===n,ply+1))
      await group(ps,quiet)
    }
    const both=(await raw(ps,'live')).map(d=>d.turns)
    for(const board of ['A','B']){
      const first=both[seats.indexOf(board+'w')]
      const next=both[seats.indexOf(board+'b')]
      assert.deepEqual(first,next)
      const own=first.filter(t=>t.board===Number(board==='B'))
      assert.ok(own.length>=4)
      log(board,'both seats agree',own.map(t=>t.san),'speaking turns',own.filter(t=>t.heard?.length).length)
    }
  }
  if(mode==='team'){
    await move(bySeat.Bb,'g8','f6')
    await group(ps,p=>p.waitForFunction(()=>game.match.moves(0).length>=2&&game.match.moves(1).length>=3))
    await group(ps,quiet)
  }
  const before=await raw(ps,'live')
  const score=d=>d.turns.map(({board,san,seed})=>({board,san,seed}))
  for(const data of before)assert.deepEqual(score(data),score(before[0]))
  if(mode==='team')log('Team scores',JSON.stringify(score(before[0])))
  const views=seats.flatMap((s,i)=>s.startsWith('A')?[before[i]]:[])
  const reactions=before[0].turns.flatMap((t,i)=>views.some(v=>v.turns[i]?.reaction)?[i]:[])
  const capture=before[0].turns.findIndex(t=>t.san==='exd5')
  const indexes=[]
  for(const i of reactions)indexes.push([i,'reaction'])
  if(capture>=0)indexes.push([capture],[capture+1])
  if(mode==='four'&&process.env.BOTH==='1'){
    for(const [i,t] of before[0].turns.entries())if(t.board===1)indexes.push([i])
  }
  if(mode==='team')indexes.push(...before[0].turns.flatMap((t,i)=>t.board===0?[[i]]:[]))
  const same=views.every(v=>JSON.stringify(v.turns)===JSON.stringify(views[0].turns))
  log('Home performances identical across Board A players',views.length>1?same:'n/a')
  let sameReplay=true
  if(process.env.REPLAY!=='0'){
    const menus=await inspect(ps,'before',indexes)
    const normalized=({buttons,banter,extras,...clips})=>({
      buttons:buttons.map(([at,part])=>[at,part]),extras,
      clips:Object.entries(clips).map(([id,clip])=>[id,clip?.english??clip?.captions??null]),
    })
    sameReplay=seats.every((seat,i)=>!seat.startsWith('A')||
      JSON.stringify(normalized(menus[i]))===JSON.stringify(normalized(menus[0])))
    log('Same replay options and readings for A players',views.length>1?sameReplay:'n/a')
    if(mode==='four'&&process.env.BOTH==='1'){
      assert.deepEqual(normalized(menus[seats.indexOf('Bw')]),normalized(menus[seats.indexOf('Bb')]))
      log('Same replay options and readings for B players',true)
    }
  }
  if(mode==='classic'&&process.env.RELOAD==='1'){
    await restore(ps)
    const after=await raw(ps,'restored')
    for(const data of after)assert.deepEqual(score(data),score(before[0]))
    const restored=await group(ps,options)
    log('restored',after.map(x=>[x.turns.length,x.turns.filter(t=>t.heard?.length).length,x.turns.filter(t=>t.reaction).length]),restored)
    if(strict)for(const [i,data] of after.entries()){
      if(JSON.stringify(restored[i])===JSON.stringify(prefs[i]))assert.deepEqual(data.turns,before[i].turns)
    }
    await inspect(ps,'after',indexes)
  }
  if(strict){assert.ok(views.length>1);assert.ok(same);assert.ok(sameReplay)}
}
let browser,site
try {
  site=await createServer({root:process.env.RUCKUS_ROOT,configFile:false,cacheDir:dir+'vite/'+variant,logLevel:'silent',server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
  await site.listen()
  const base=site.resolvedUrls.local[0]
  const ps=[],errs=[]
  browser=await chromium.launch({executablePath:systemBrowser(),args:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
  for(let i=0;i<total;i++){
    const locale=(total===4?i===1||i===2:i%2)?'ru-RU':'en-US'
    const ctx=await browser.newContext({viewport:{width:900,height:660},locale,reducedMotion:'no-preference'})
    await ctx.addInitScript(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.clipCopy=text}}})
      window.captions=[]
      const waitForBubble = setInterval(()=>{
        const bubble=document.querySelector('#bubble')
        if(!bubble)return
        clearInterval(waitForBubble)
        new MutationObserver(()=>{
          if(!window.game?.match.online||bubble.hidden||bubble.style.visibility==='hidden')return
          const msg=bubble.textContent
          if(msg&&msg!==window.captions.at(-1))window.captions.push(msg)
        }).observe(bubble,{subtree:true,childList:true,attributes:true})
      },100)
    })
    await ctx.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await ctx.routeWebSocket(/^wss?:/,ws=>ws.close())
    const p=await ctx.newPage()
    p.setDefaultTimeout(48000)
    ps.push(p)
    p.on('pageerror',e=>errs.push(e.name))
    await p.goto(base)
    await p.locator('nav [data-do=new]').waitFor()
    assert.equal(await p.locator('html').getAttribute('lang'),locale.slice(0,2))
    log('Ready',i,locale)
  }
  const [h]=ps
  await setup(h,true)
  await dialog(h,'apply')
  await waitFor(h,'.room-status',/Waiting for players/)
  for(let i=1;i<ps.length;i++)await join(h,ps[i],i+1)
  const seats=await group(ps,p=>p.locator('.room-seat.self').getAttribute('data-chair'))
  await dialog(h,'launch')
  await group(ps,p=>p.locator('nav [data-do=room]').waitFor())
  await run(ps,Object.fromEntries(ps.map((p,i)=>[seats[i],p])))
  assert.deepEqual(errs,[])
  log('Complete')
}catch(e){
  process.exitCode=1
  log('Failed',e.name,String(e.stack).match(/check\.mjs:\d+:\d+/g))
}finally{
  await browser?.close()
  await site?.close()
}
