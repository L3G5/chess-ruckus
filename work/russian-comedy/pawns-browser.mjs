// Only use public controls. Compare the browser's real stereo source with
// the score on a 10 ms grid. A single moved or missing hit should stand out.
import {withReel} from './preview.mjs'
import {availableClips,staging} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import {Hz} from '../foley/instruments.ts'
import {Score,scoreMove} from '../foley/score.ts'
import {moveDuration} from '../choreography/index.ts'
import {stereo} from '../ru-finale-foley/mix.ts'
import {libraryRu} from '../ru-library/index.ts'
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
const list=[
  ['p4','modern','ru',42,'.25',.535],
  ['p5','medieval','en',43,'1.5',.71],
  ['p8','court','ru',42,'.5',.719],
  ['p11','festival','en',43,'1',.783],
]
await withReel('pawns',async({p,engine,mode,el,film,snap,view,seek,url})=>{
  await p.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.samples=[]
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.numberOfChannels===2&&this.buffer.duration>.5)window.samples.push(this.buffer)
      return start.apply(this,args)
    }
  })
  await p.addInitScript({content:'window.readEnergy='+bins.toString()})
  for(const [id,style,lang,seed,rate,mark] of list){
    if(process.env.ONLY_CLIP&&id!==process.env.ONLY_CLIP)continue
    await view(...(id==='p5'||id==='p11'?[390,844]:[1252,805]))
    const clip=availableClips(defaults()).find(c=>c.id===id)
    const {spec}=staging(clip,seed)
    const ms=Math.max(1680,Math.round(moveDuration(spec)*2.18))
    const score=scoreMove(spec,ms),adjusted=new Score(seed,ms/1000/Number(rate))
    for(const h of score.hits)adjusted.hits.push({...h,at:h.at/score.seconds*adjusted.seconds})
    const expected=stereo(adjusted,0)
    await p.goto(url+'?clip='+id+'&set='+style+'&take='+seed+'&lang='+lang)
    await el('#watch').waitFor()
    assert.equal(await el('#clip-name').innerText(),lang==='ru'?libraryRu[clip.name]:clip.name)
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
  for(const [q,id] of [
    ['пешка с рупором','p4'],['pawn with a megaphone','p4'],['пешка в пачке','p5'],
    ['пешка с гирями','p8'],['kettlebell','p8'],['pawn lift doors','p11'],
    ['queen with a fan','q6'],['королева с цветами','q2'],
  ]){
    await el('#query').fill(q)
    const hit=el('#reel-list [data-clip]').first()
    await p.waitForFunction(value=>document.querySelector('#reel-list [data-clip]')?.dataset.clip===value,id)
    assert.equal(await hit.getAttribute('data-clip'),id,q)
  }
  await el('#query').fill('пешка с гирями')
  await el('[data-clip="p8"]').first().click()
  assert.equal(await el('#cinema').getAttribute('data-clip-id'),'p8')
  await seek(.716)
  await snap('props')
  console.log(engine,mode||'dev','object searches in both languages and opening from the filtered list')
})
