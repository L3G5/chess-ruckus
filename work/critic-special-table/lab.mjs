import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
export const home=fileURLToPath(new URL('.',import.meta.url))
for(const dir of ['.cache','screens'])mkdirSync(home+dir,{recursive:true})
for(const name of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[name]=home+'.cache'
export const save=(name,data)=>writeFileSync(home+name+'.json',JSON.stringify(data,null,2)+'\n')

export async function visit(run,plugins=[]) {
  const server=await createServer({configFile:false,plugins,cacheDir:home+'vite',logLevel:'error',
    server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']}})
  let b
  const issues=[]
  try {
    await server.listen()
    const url=server.resolvedUrls.local[0]
    b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
    const open=async(lang='en',size='desk')=>{
      const phone=size==='phone'
      const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1180,height:764},
        reducedMotion:'no-preference',deviceScaleFactor:1,locale:lang==='ru'?'ru-RU':'en-US',hasTouch:phone,isMobile:phone})
      p.setDefaultTimeout(12000)
      p.on('pageerror',e=>{console.error(e.stack);issues.push(e.stack)})
      p.on('console',m=>{if(m.type()==='error'){console.error(m.text());issues.push(m.text())}})
      await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
      await p.goto(url+'?lang='+lang)
      await p.waitForFunction(()=>window.game?.time>20)
      await p.context().grantPermissions(['clipboard-read','clipboard-write'])
      return p
    }
    await run({url,open,issues})
  }finally{
    await b?.close()
    await server.close()
  }
}

export async function setup(p,{variant='standard',index=518,opening=[],photo=[],options={},seed}={}) {
  return p.evaluate(async({variant,index,opening,photo,options,seed})=>{
    const chess=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const photos=new Map()
    for(const id of photo){
      // Synthetic, local head shots. Distinct coordinates make identity visible.
      const tile=document.createElement('canvas')
      tile.width=tile.height=128
      const ctx=tile.getContext('2d')
      ctx.fillStyle=photos.size?'#ffa836':'#46f8cf'
      ctx.fillRect(0,0,128,128)
      ctx.font='bold 50px sans-serif';ctx.fillStyle='#10294c'
      ctx.textAlign='center';ctx.fillText(id.slice(2),64,80)
      photos.set(id,tile.toDataURL())
    }
    const g=window.game
    g.begin({...defaults(),players:'local',lineup:'four',variant,index,turnBoard:false,...options},photos)
    for (const command of opening) {
      const [board,m]=Array.isArray(command)?command:[0,command]
      const legal=chess.legalMoves(g.match.positions[board])
      const move=legal.find(a=>a.from===chess.parseSquare(m.slice(0,2))&&a.to===chess.parseSquare(m.slice(2,4))&&a.promotion===m[4])
      if(!move)throw Error('Illegal opening '+m)
      g.match.push(board,move,17173+g.match.turns.length)
    }
    if(opening.length)g.apply(g.options,photos,true)
    if(seed!==undefined){
      const original=g.perform.bind(g)
      g.perform=(a,b,c)=>original(a,b,c??seed)
    }
    window.audioLog=[]
    const sound=g.sound
    if(!window.instrumented){
      window.instrumented=true
      const play=sound.play.bind(sound)
      sound.play=(score,pan,channel)=>{
        const chosen=play(score,pan,channel)
        if(channel!=='ui'){
          const buffer=Array.from(sound.active).at(-1)?.track.buffer
          const summary={when:Math.round(g.time),channel:channel||'board',seconds:score.seconds,
            hits:score.hits.map(({at,sound})=>[Math.round(at*1000),sound]),chosen:!!chosen,context:sound.context?.state}
          if(buffer&&chosen){
            const left=buffer.getChannelData(0)
            let max=0,mean=0
            for(const value of left){max=Math.max(max,Math.abs(value));mean+=value**2}
            summary.peak=Number(max.toFixed(3));summary.rms=Number(Math.sqrt(mean/left.length).toFixed(4))
          }
          window.audioLog.push(summary)
        }
        return chosen
      }
    }
    return g.match.turns.map(t=>t.result.san)
  },{variant,index,opening,photo,options,seed})
}

export async function screenshot(p,name) {
  await p.screenshot({path:home+'screens/'+name+'.png',timeout:15000})
}
export async function square(p,name) {
  const pos=await p.evaluate(([file,rank])=>window.stage.where('abcdefgh'.indexOf(file)+8*(+rank-1)),name)
  const board=p.locator('#board')
  if(await p.evaluate(()=>navigator.maxTouchPoints))await board.tap({position:pos})
  else await board.click({position:pos})
}
export async function play(p,m,name,delivery=false) {
  await p.waitForFunction(()=>!game.main.busy&&!game.tween&&game.match.playersTurn)
  const n=await p.evaluate(()=>game.match.turns.length)
  if(m[1]==='@')await p.locator('[data-drop="'+m[0]+'"]:visible').first().click()
  else await square(p,m.slice(0,2))
  await square(p,m.slice(2,4))
  if(m[4]){
    await p.locator('[data-do="promote-'+m[4]+'"]').waitFor()
    await screenshot(p,name+'-chooser')
    await p.locator('[data-do="promote-'+m[4]+'"]').click()
  }
  await p.waitForFunction(n=>game.match.turns.length===n+1,n)
  const move=await p.evaluate(()=>{
    const t=game.match.turns.at(-1),a=game.main.motion
    return {san:t.result.san,board:t.board,piece:t.result.piece,captured:t.result.captured,
      move:t.result.move,zoom:a?.zoom,seed:t.seed,duration:a?.duration,start:Math.round(a?.start)}
  })
  if(name){
    await p.waitForFunction(()=>!game.main.motion||game.time>game.main.motion.start+.34*game.main.motion.duration)
    await screenshot(p,name+'-action')
  }
  await p.waitForFunction(()=>!game.main.busy)
  if(delivery)await p.waitForTimeout(200)
  if(name)await screenshot(p,name+'-landed')
  if(name)await p.waitForTimeout(delivery?700:500)
  if(name)await screenshot(p,name+'-after')
  const final=await p.evaluate(()=>{
    const t=game.match.turns.at(-1)
    return {remarks:t.remarks?.map(h=>[h.name,h.text]),exchange:t.scene?.exchange?.key,reaction:t.reaction,
      info:document.querySelector('#last')?.textContent,tracks:window.audioLog.splice(0)}
  })
  return {...move,...final}
}

export async function seek(p,t) {
  await p.locator('#playhead').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))},String(t))
}

export async function state(p) {
  return p.evaluate(()=>{
    const view=game.menu.library
    const theatre=view.theatre
    const $=q=>document.querySelector(q)
    const action=k=>{const e=$('[data-film="'+k+'"]');return e?.getClientRects().length?e.textContent.trim()||'button':false}
    return {language:document.documentElement.lang,title:$('#clip-name').innerText,clip:$('#cinema').dataset.clipId,
      billing:$('#billing').innerText,seed:view.seed,cast:theatre.cast,
      places:theatre.places,words:$('#exchange').textContent.trim(),
      extras:$('#after-move').innerText.split('\n').filter(Boolean),controls:Object.fromEntries(
        ['compare','recorded','vary','link','lines','exchange','with-lines','variant','favorite','reaction','sketch'].map(k=>[k,action(k)]))}
  })
}
export async function replay(p,idx,name,t=467) {
  await p.locator('nav [data-do=moves]').click()
  const row=p.locator('.history-list button[data-replay="'+idx+'"]:not([data-part])')
  if(await row.count()===0&&await p.locator('[data-tab=other]').count())await p.locator('[data-tab=other]').click()
  await row.waitFor()
  await p.waitForTimeout(250)
  await screenshot(p,name+'-record')
  await row.click()
  await seek(p,t)
  const opened=await state(p)
  await screenshot(p,name+'-replay')
  await p.locator('[data-film=locale]').click()
  const changed=await state(p)
  await screenshot(p,name+'-translated')
  return {opened,changed}
}
