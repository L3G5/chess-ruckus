import {test,snap,click} from './browser.mjs'
import {install,scene,inspect} from './fixtures.mjs'
await test('reply',async(p,out)=>{
  await install(p)
  await p.keyboard.press('Tab')
  for(const [key,row,opts] of [['near',3,{}],['check',7,{zoomMoves:true}],['pass',1,{}]]){
    await scene(p,key,row,{players:'cpu',side:'w',zoomAntics:false,speed:'normal',...opts})
    const entry=out[key]={}
    await p.waitForFunction(()=>!!game.voice.current)
    entry.start=await inspect(p)
    const count=await p.evaluate(()=>game.match.turns.length)
    await p.waitForFunction(n=>game.match.turns.length>n,count)
    entry.motion=await inspect(p)
    await p.waitForFunction(()=>!game.main.busy)
    entry.landing=await inspect(p)
    await p.waitForFunction(()=>!game.voice.current||game.voice.current.remaining.length===0)
    await p.waitForTimeout(310)
    entry.second=await inspect(p)
    await snap(p,'cpu-answer-'+key)
    await click(p,'#locale')
    entry.alternate=await inspect(p)
    await click(p,'#locale')
  }
},{width:390,height:844})
