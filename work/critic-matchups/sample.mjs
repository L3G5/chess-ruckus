import {execFileSync} from 'node:child_process'
import {appendFile} from 'node:fs/promises'
export async function sample(page,set,clips,times=[.18,.34,.50,.65,.77,.87],tag='',full=false){
 const tap = async s=>page.locator(s).first().click({timeout:5500})
 const panel = page.locator('#preview')
 const wait2=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))))
 const setting = page.locator('#try-style')
 if(await setting.inputValue()!==set)await setting.selectOption(set)
 const locMode = await page.evaluate(()=>innerWidth<500?'m':'d')
 const marker = [locMode,set,tag].filter(Boolean).join('-')
 const head = page.locator('#playhead')
 const lang = await page.locator('html').getAttribute('lang')
 for(const clip of clips){
   const started = Date.now()
   const filename = 'screens/'+marker+'-'+clip
   const actor=page.locator('[data-actor='+clip[0]+']')
   if(await actor.getAttribute('aria-pressed')!=='true')await actor.click({timeout:5000})
   await tap('[data-clip="'+clip+'"]')
   await wait2()
   if(await page.locator('[data-film=play]').getAttribute('aria-label').then(t=>/Pause|пау|приостанов/i.test(t)))await tap('[data-film=play]')
   await wait2()
   const bounds = await panel.boundingBox()
   const shots=[]
   for(let i=0;i<times.length;i++){
     const target = Math.round(1000*times[i])
     await head.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},target)
     await wait2()
     const value=await head.inputValue()
     if(Math.abs(value-target)>2)throw new Error('moved after scrub, '+value+' expected '+target)
     const file = filename+'-'+i+'.png'
     await page.screenshot({path:file,clip:bounds})
     if(full && i===Math.floor(times.length/2))await page.screenshot({path:filename+'-full.png'})
     shots.push([file,value])
   }
   const perline = times.length%3===0?3:4
   execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',filename+'-%d.png','-vf','scale=410:-1,tile='+perline+'x'+(Math.ceil(times.length/perline))+':padding=2:margin=1','-frames:v','1',filename+'.png'])
   const log={lang,clip,set,bounds,filename,shots,elapsed:Date.now()-started}
   await appendFile('runs.jsonl',JSON.stringify(log)+'\n')
   console.log(filename,log.elapsed)
 }
}
