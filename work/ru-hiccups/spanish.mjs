import {run,root,sheet} from './review.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const marks=[.222,.408,.452,.5,.552,.58,.632,.672,.795,.839,.875,.912]
const shots=[]
const tag=process.env.TAG||'spanish'
for(const phone of (process.env.PHONE?[true]:[true,false])){
  await run(async p=>{
    await p.evaluate(async()=>{
      const c=reel.stage.canvas
      reel.dispose()
      c.remove()
      window.study=await import('/work/critic-sight/live.js')
      window.box=(await import('/work/ru-hiccups/box.js')).box
    })
    for(const style of (process.argv.length>2?process.argv.slice(2):['modern','medieval','court','festival'])){
      for(const seat of ['w','b']){
        const start=await p.evaluate(async ({style,seat})=>study.start({
          key:'spanish',style,seat,lang:'ru',take:'first',trial:'current',draw:true
        }),{style,seat})
        assert.equal(start.take,'first')
        assert.equal(start.san,'Bxc6')
        const prefix=root+'/screens/'+tag+'-'+(phone?'phone':'desktop')+'-'+style+'-'+seat
        const records=[]
        for(const [i,t] of marks.entries()){
          const data=await p.evaluate(({t,start})=>{
            study.at(study.beat(t))
            const dimensions=id=>box(stage,{id})
            return {t,clock:study.lens().q,bishop:dimensions(start.lead),knight:dimensions(start.victim),caption:document.getElementById('bubble').innerText}
          },{t,start})
          records.push(data)
          await p.screenshot({path:prefix+'-'+i+'.png',animations:'disabled'})
        }
        sheet(prefix,marks.length,phone?205:423)
        shots.push({start,phone,records})
        console.log(phone,style,seat,'knight',records[6].knight,'clamp',records[10].bishop,'lines',records[1].caption,records[6].caption)
      }
    }
  },phone)
}
writeFileSync(root+'/.cache/'+tag+'.json',JSON.stringify(shots))
