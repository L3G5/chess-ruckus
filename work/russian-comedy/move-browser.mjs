// Only use public controls. Compare the browser's real stereo source with
// the score on a 10 ms grid. A single moved or missing hit should stand out.
import {withReel} from './preview.mjs'
import {takeTiming} from '../../src/game/capture.ts'
import {ru} from '../../src/i18n/index.ts'
import {availableClips,staging,firstReading,linesFor} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import {Hz} from '../foley/instruments.ts'
import {Score,scoreMove} from '../foley/score.ts'
import {moveDuration} from '../choreography/index.ts'
import {stereo} from '../ru-finale-foley/mix.ts'
import assert from 'node:assert/strict'

function bins(samples){
  const out=[]
  for(let j=0;j<samples.length;j+=240){
    let ss=0
    for(let k=j;k<j+240&&k<samples.length;k++)ss+=samples[k]*samples[k]
    out.push(Math.sqrt(ss/240))
  }
  return out
}
export function testMoves(title,list,queries){
  return withReel(title,async({p,engine,mode,el,film,snap,view,seek,url})=>{
    await p.addInitScript(()=>{
      const start=AudioBufferSourceNode.prototype.start
      window.samples=[]
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.numberOfChannels===2&&this.buffer.duration>.5)window.samples.push(this.buffer)
        return start.apply(this,args)
      }
    })
    await p.addInitScript({content:'window.readEnergy='+bins.toString()})
    for(const [id,style,lang,seed,rate,mark,phone] of list){
      if(process.env.ONLY_CLIP&&id!==process.env.ONLY_CLIP)continue
      await view(...(phone?[390,844]:[1252,805]))
      const clip=availableClips(defaults()).find(c=>c.id===id)
      const {spec}=staging(clip,seed)
      spec.style=style
      const opts={...defaults(),style}
      const lines=linesFor(clip,opts,firstReading(clip,opts,seed))
      const ms=spec.captured?takeTiming(spec,lines).duration:Math.max(1680,Math.round(moveDuration(spec)*2.18))
      const score=scoreMove(spec,ms),adjusted=new Score(seed,ms/1000/Number(rate))
      for(const h of score.hits)adjusted.hits.push({...h,at:h.at/score.seconds*adjusted.seconds})
      const expected=stereo(adjusted,0)
      await p.goto(url+'?clip='+id+'&set='+style+'&take='+seed+'&lang='+lang)
      await el('#watch').waitFor()
      if(lang==='ru')assert.match(ru(clip.name),/[А-Яа-яЁё]/)
      assert.equal(await el('#clip-name').innerText(),lang==='ru'?ru(clip.name):clip.name)
      if(spec.captured||clip.group==='moves'){
        assert.equal(lines.length,spec.captured?2:1)
        const labels=await el('#exchange p').allTextContents()
        for(const [i,line] of lines.entries())assert.ok(labels[i].includes(lang==='ru'?ru(line.text):line.text),line.text)
      }
      await snap(id+'-start')
      await el('#play-rate').selectOption(rate)
      await film('watch')
      await p.waitForFunction(()=>window.samples.length>0)
      const got=await p.evaluate(()=>{
        const b=window.samples.at(-1)
        return {rate:b.sampleRate,len:b.length,energy:[0,1].map(c=>window.readEnergy(b.getChannelData(c)))}
      })
      assert.equal(got.rate,Hz)
      assert.equal(got.len,expected[0].length,id+' duration')
      let delta=0
      for(const ch of [0,1]){
        const reference=bins(expected[ch])
        for(const [i,n] of reference.entries())delta=Math.max(delta,Math.abs(got.energy[ch][i]-n))
      }
      assert.ok(delta<.001,id+' mismatch '+delta)
      await seek(mark)
      await snap(id+'-joke')
      await film('enlarge')
      await snap(id+'-big')
      assert.equal((await el('#playhead').inputValue()),String(mark*1000))
      await film('enlarge')
      console.log(engine,mode||'dev',id,style,lang,rate,got.len+' frames, max RMS discrepancy',delta.toFixed(6))
    }
    await film('search')
    for(const [q,id,guest] of queries){
      await el('#query').fill(q)
      if(guest){
        const board=await el('body').getAttribute('data-style')
        await film('suggest')
        assert.equal(await el('#try-style').inputValue(),guest)
        assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
        assert.ok((await el('#exchange').textContent()).includes(q),q)
        assert.equal(await el('body').getAttribute('data-style'),board)
        continue
      }
      const hit=el('#reel-list [data-clip]').first()
      await p.waitForFunction(value=>document.querySelector('#reel-list [data-clip]')?.dataset.clip===value,id)
      assert.equal(await hit.getAttribute('data-clip'),id,q)
    }
    const [query,id]=queries[0]
    await el('#query').fill(query)
    await p.waitForFunction(value=>document.querySelector('#reel-list [data-clip]')?.dataset.clip===value,id)
    await el('#reel-list [data-clip]').first().click()
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
    await seek(list.find(c=>c[0]===id)[5])
    await snap('props')
    console.log(engine,mode||'dev','object searches in both languages and opening from the filtered list')
  })
}
