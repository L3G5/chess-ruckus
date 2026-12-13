import {openBrowser,profiles,phone,server,paths,prepared,snapshot,shot,save} from './local.mjs'
import assert from 'node:assert/strict'
const [id='base',profile='slow',modes='game',tests='cold,warm']=process.argv.slice(2)
const b=await openBrowser()
const srv=await server({...profiles[profile],raw:!!process.env.RAW})
try{
  for(const mode of modes.split(',')){
    const {p,errors,unwanted}=await phone(b,srv,profile)
    try{
      for(const run of tests.split(',')){
        const label=[id,profile,mode,run].join('-')
        if(!p.url().startsWith("about:blank")){await p.goto("about:blank");await p.waitForTimeout(600)}
        await p.goto(srv.url+paths[mode],{waitUntil:'commit'})
        await prepared(p,mode)
        if(process.env.CAPTURE&&mode!=='room')await shot(p,label+'-ready')
        if(process.env.PLAY){
          if(mode==='clip'){
            await p.locator('#watch').tap()
            await p.waitForFunction(()=>probe.marks.advance)
          }else if(mode!=='room'){
            await p.touchscreen.tap(215,455)
            await p.waitForFunction(()=>probe.marks.selected,undefined,{timeout:2500})
            await p.touchscreen.tap(215,390)
            await p.waitForFunction(()=>probe.marks.move,undefined,{timeout:3000})
          }
        }
        await p.waitForTimeout(+(process.env.DWELL??1300))
        const data=await snapshot(p)
        save(label,{...data,errors,unwanted})
        console.log(label,JSON.stringify(data.summary))
        if(process.env.CAPTURE&&mode!=='room')await shot(p,label+'-settled')
        assert.deepEqual(errors,[])
        assert.deepEqual(unwanted,[])
      }
    }finally{await p.close()}
  }
}finally{await b.close();srv.close()}
