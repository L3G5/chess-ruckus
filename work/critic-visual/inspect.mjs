import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
const dir=resolve('work/critic-visual')
process.env.TMPDIR=dir
const vite=await createServer({configFile:false,cacheDir:dir+'/vite',server:{host:'127.0.0.1',port:5238,hmr:false,watch:null},logLevel:'error'})
let chrome
try{
  await vite.listen()
  chrome=await browser()
  const p=await chrome.newPage({viewport:{width:390,height:844},hasTouch:true})
  p.on('pageerror',error=>console.error(error))
  p.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().includes('stall due'))console.log(m.text().slice(0,450))})
  p.setDefaultTimeout(20000)
  await p.goto(vite.resolvedUrls.local[0])
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(async()=>{window.rules=await import('/work/chess/index.ts')})
  const shot=async name=>{await p.screenshot({path:dir+'/screens/'+name+'.png'});console.log('Captured',name)}
  const fit=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(400)}
  const tap=async(sq,height=.15)=>{
    const {x,y}=await p.evaluate(({sq,height})=>{const i='abcdefgh'.indexOf(sq[0])+8*(Number(sq[1])-1),r=stage.canvas.getBoundingClientRect(),q=stage.where(i,height);return{x:q.x+r.left,y:q.y+r.top}},{sq,height})
    await p.touchscreen.tap(x,y)
  }
  const button=async selector=>p.locator(selector).tap()
  const go=async(opts={},fen)=>{await p.evaluate(({opts,fen})=>{const o={...game.options,sound:false,style:'court',variant:'standard',side:'w',speed:'normal',frequency:'off',...opts};game.begin(o,new Map(),fen?.map((f,i)=>rules.fromFen(f,o.variant,i?'B':'A')));game.jobs=[];game.bots.forEach(b=>b.cancel())},{opts,fen});await p.waitForFunction(()=>!game.main.dirty)}
  const run=process.argv.slice(2)
  if(run.includes('play')){
    await p.waitForFunction(()=>game.time>1000)
    await shot('tap-start')
    await tap('e2');await shot('tap-e2');await tap('e4')
    await p.waitForFunction(()=>game.match.turns.length===2&&!game.main.busy)
    await shot('tap-reply')
    await button('.actions [data-do="new"]')
    await button('[data-value="chess960"]')
    await button('[data-value="modern"]')
    await button('[data-field="side"][data-value="b"]')
    await shot('tap-new')
    await button('[data-do="apply"]')
    await p.waitForFunction(()=>game.match.turns.length===1&&!game.main.busy)
    await shot('tap-960')
    await tap('d7');await shot('tap-960-d7');await tap('d5')
    await p.waitForFunction(()=>game.match.turns.length===3&&!game.main.busy)
    await shot('tap-960-reply')
    await button('.actions [data-do="new"]')
    await button('[data-value="bughouse"]')
    await button('[data-value="medieval"]')
    await button('[data-value="w"]')
    await button('[data-do="apply"]')
    await tap('e2');await tap('e4')
    await p.waitForFunction(()=>game.match.moves(0).length===2&&!game.main.busy)
    await shot('tap-bug')
    await button('[data-do="expand"]#partner-expand')
    await shot('tap-partner')
    await p.keyboard.press('Escape')
    await fit(320,568)
    await shot('bug-small')
    await fit(568,320)
    await shot('bug-horiz')
    await fit(768,1024)
    await shot('bug-tablet')
    await fit(1366,768)
    await shot('bug-desktop')
  }
  if(run.includes('parts')){
    await fit(1366,768)
    for(const style of ['festival','modern','medieval','court']){
      await go({style})
      await shot(style+'-desktop')
      await p.evaluate(()=>{stage.orient(0,.58,1.4);game.main.invalidate()})
      await p.waitForTimeout(300)
      await shot(style+'-detail')
    }
  }
  if(run.includes('photo')){
    await go({speed:'reduced'})
    await button('[data-do="cast"]')
    await p.locator('#photo').setInputFiles('public/art/players.webp')
    const c=p.locator('.crop canvas')
    const box=await c.boundingBox()
    await p.mouse.move(box.x+box.width*.15,box.y+box.height*.5)
    await p.mouse.down()
    await p.mouse.move(box.x+box.width*.65,box.y+box.height*.5)
    await p.mouse.up()
    await shot('photo-crop')
    await button('[data-do="crop"]')
    await shot('photo-fit')
    await button('[data-do="apply"]')
    await tap('e2')
    await tap('e4')
    await p.waitForFunction(()=>game.match.turns.length===2&&!game.main.busy)
    await shot('photo-mobile')
    await fit(1280,800)
    for(const style of ['court','medieval','modern','festival']){
      await p.evaluate(style=>{game.apply({...game.options,style},game.photos)},style)
      await p.waitForTimeout(600)
      await shot('photo-'+style)
    }
  }
  if(run.includes('freeze')){
    const samples=async (style,what,fen,from,to,times,choose,narrow=false)=>{
      await go({style},[fen])
      console.log(what,await p.evaluate(({from,to,choose})=>{
        const sq=s=>'abcdefgh'.indexOf(s[0])+8*(Number(s[1])-1)
        Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
        game.options.frequency='often'
        game.director.random=()=>choose.shift()??0
        const step=game.match.legal.find(m=>m.from===sq(from)&&m.to===sq(to))
        game.play(0,step)
        game.jobs=[];game.bots.forEach(b=>b.cancel())
        const {start,duration,scene}=game.main.motion
        window.frame=t=>{
          game.time=start+Math.max(0,t<0?(1+t)*duration:duration+t)
          game.main.tick(game.time)
          game.voice.tick(game.time)
          return {bubble:game.voice.current?.line.speaker.id,end:game.voice.current?.end-game.time,modal:game.endingAt-game.time}
        }
        return {duration,scene}
      },{from,to,choose}))
      if(times[0]>0)await p.evaluate(()=>frame(.1))
      for(const t of times){
        console.log(await p.evaluate(t=>frame(t),t))
        await p.waitForTimeout(280)
        await shot('timed-'+what+'-'+t)
      }
      await p.evaluate(()=>{delete game.paused;game.endingAt=0})
    }
    const slap='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
    const capture='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
    const mate='rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq g3 0 2'
    await fit(390,844)
    await samples('court','slap',slap,'e7','e5',[220,640,1200,3400],[0,0,0,0,0])
    await samples('court','mate',mate,'d8','h4',[500,1900,3300],[0])
    await fit(1280,800)
    await samples('court','capture',capture,'e4','d5',[-.48,-.24,140,3500],[0,0,.999])
    await samples('modern','office',slap,'e7','e5',[380,622,870,1300],[0,0,.9,0,0])
    await samples('festival','cartoon',slap,'e7','e5',[640,1100],[0,0,.9,0,0])
  }
  if(run.includes('issues')){
    await fit(390,844)
    await go({variant:'bughouse',speed:'reduced',style:'modern'})
    await button('[data-do="cast"]')
    await button('[data-field="board"][data-value="1"]')
    await shot('bug-cast')
    await fit(320,568)
    await shot('bug-cast-small')
    await p.keyboard.press('Escape')
    await fit(390,844)
    await p.evaluate(()=>{stage.orient(.01,.94,1.75);game.main.invalidate()})
    await p.waitForTimeout(200)
    await shot('zoom-mobile')
    await go({style:'modern',variant:'chess960',index:607,side:'b',speed:'reduced'})
    await shot('appearance-960')
    await button('[data-do="cast"]')
    await shot('appearance-cast')
    await p.keyboard.press('Escape')
    await go({variant:'chess960',index:607,side:'b',speed:'reduced',style:'festival'})
    await fit(320,568)
    await shot('festival-small')
    await fit(568,320)
    await shot('festival-landscape')
    await fit(1280,700)
    await go({variant:'bughouse',speed:'reduced',style:'festival'})
    await shot('festival-bug')
    await fit(320,568)
    await shot('festival-bug-small')
    await fit(568,320)
    await shot('festival-bug-landscape')
    await fit(1000,600)
    await shot('festival-bug-tablet')
  }
}finally{await chrome?.close();await vite.close()}
