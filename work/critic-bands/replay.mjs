import {test,snap,save} from './launch.mjs'
import assert from 'node:assert/strict'
await test('replay',async(p,out)=>{
 const state=out.start=await p.evaluate(()=>{
   const s=beginTake({opt:{sound:false}})
   at(.63)
   game.command('replay')
   const lib=game.menu.library
   lib.pause()
   window.library=lib
   window.data=()=>{
      const rect=el=>{const {left,top,right,bottom}=el.getBoundingClientRect();return [left,top,right,bottom].map(Math.round)}
      const shell=document.querySelector('.modal .contents')
      const rows=[...document.querySelectorAll('#exchange p')].map(el=>({visible:getComputedStyle(el).visibility==='visible',text:el.textContent,rect:rect(el)}))
      return {rows,shell:rect(shell),scroll:shell.scrollTop,canScroll:shell.scrollHeight-shell.clientHeight,playing:lib.playing,position:lib.position,
        mode:lib.clip.id,delivery:lib.theatre.delivery,duration:lib.theatre.duration,poster:lib.poster,lang:document.documentElement.lang,
        pausedTime:game.time,archive:game.voice.archive.length}
   }
   return {s,time:game.time}
 })
 await p.evaluate(async()=>{await document.fonts.ready;document.querySelectorAll('#modal').forEach(el=>el.getAnimations().forEach(a=>a.finish()))})
 out.first=await p.evaluate(()=>{library.seek(.499);return data()})
 await snap(p,'replay-first')
 out.second=await p.evaluate(()=>{library.seek(.501);return data()})
 await snap(p,'replay-second')
 assert.deepEqual(out.first.rows.map(r=>r.visible),[true,false])
 assert.deepEqual(out.second.rows.map(r=>r.visible),[true,true])
 assert.equal(out.second.duration,state.s.duration)
 await p.locator('[data-film=locale]').click()
 await p.locator('[data-film=reset]').click()
 out.locale=await p.evaluate(()=>data())
 assert.equal(out.locale.lang,'en')
 assert.equal(out.locale.duration,state.s.duration)
 assert.equal(out.locale.position,out.second.position)
 assert.equal(out.locale.pausedTime,state.time)
 await p.locator('[data-film=locale]').click()
 out.resume=await p.evaluate(()=>{game.menu.close();at(.68);return info()})
 assert.equal(out.resume.who,state.s.lines[1][0])
 const pick=await p.evaluate(()=>{
    const i=positions.nn.findIndex(({fen,from,to})=>{const r=rules.play(rules.fromFen(fen),{from,to});return !r.status.check&&!r.status.over})
    const s=beginTake({id:'nn',row:1,pick:i})
    at(1.01)
    game.command('replay')
    window.library=game.menu.library
    library.pause()
    library.seek(.63)
    return s
 })
 out.nn=pick
 // Rebind after recreation and inspect real clipping inside the scrolling modal.
 await p.evaluate(()=>{
   window.frame=()=>{
     const shell=document.querySelector('.modal .contents')
     const rect=el=>{const {left,top,right,bottom}=el.getBoundingClientRect();return [left,top,right,bottom].map(Math.round)}
     const outer=rect(shell)
     const rows=[...document.querySelectorAll('#exchange p')].map(el=>({text:el.textContent,rect:rect(el),visible:getComputedStyle(el).visibility==='visible'}))
     const end=rows.at(-1).rect
     return {outer,rows,clip:Math.max(0,end[3]-outer[3]),xclip:Math.max(0,end[2]-outer[2]),scroll:shell.scrollTop,maxScroll:shell.scrollHeight-shell.clientHeight,position:library.position,delivery:library.theatre.delivery}
   }
 })
 for(const [width,height] of [[320,568],[568,320],[667,375],[844,390],[1280,800]]){
   await p.setViewportSize({width,height})
   await p.evaluate(async()=>{await document.fonts.ready;document.querySelector('#modal').getAnimations().forEach(a=>a.finish());document.querySelector('.modal .contents').scrollTop=0;library.theatre.resize()})
   const take=out[width]={}
   for(const mode of ['normal','enlarged']){
      if(mode==='enlarged')await p.locator('[data-film=enlarge]').click()
      await snap(p,'replay-'+width+'-'+mode)
      const v=take[mode]=await p.evaluate(()=>frame())
      console.log(width,mode,v.clip,v.xclip,v.scroll,v.maxScroll)
      if(mode==='enlarged')await p.locator('[data-film=enlarge]').click()
   }
   save('replay',out)
 }
 out.reset=await p.evaluate(()=>{
   library.load(library.clips.find(c=>c.id==='nxn-story'),undefined,42,false,1,.62)
   const before=frame()
   library.command('lines')
   const changed=frame()
   library.command('reset')
   const reset=frame()
   return {before,changed,reset}
 })
 assert.deepEqual(out.reset.changed.delivery,out.reset.reset.delivery)
 assert.ok(out.reset.changed.rows[0].text!==out.reset.before.rows[0].text)
 console.log('Replay assertions passed.')
},{width:320,height:568},{isMobile:true,hasTouch:true})
