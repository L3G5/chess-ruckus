// Offline audition of the actual library's audio(), exchange(), preview() and render().
// TSX_DISABLE_CACHE=1 node --import tsx work/critic-acoustics/catalogue.mjs
import {registerHooks} from 'node:module'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {Foley} from '../foley/index.ts'
import {Hz,isVoice,sample} from '../foley/instruments.ts'
import {stereo} from '../ru-finale-foley/mix.ts'
import {availableClips,castFor,staging,scriptsFor} from '../../src/library/catalogue.ts'
import {sequenceFor} from '../../src/library/stories.ts'
import {Theatre} from '../../src/library/theatre.ts'
import {defaults} from '../../src/game/options.ts'
import {changeLocale} from '../../src/i18n/index.ts'
import {Match} from '../../src/game/match.ts'
import {Director} from '../writers-room/index.ts'
import {productionFor} from '../eras/index.ts'
import {interval} from '../../src/library/pace.ts'
import {atLine,atBeat} from '../russian-comedy/stories.ts'
registerHooks({load(url,ctx,next){if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};return next(url,ctx)}})
const {Library}=await import('../../src/library/library.ts')
const out=resolve('work/critic-acoustics/.cache')
mkdirSync(out,{recursive:true})
const nil=()=>{}
globalThis.document={documentElement:{},querySelector:()=>({classList:{toggle:nil},setAttribute:nil})}
const options={...defaults(),style:'medieval',index:518}
const match=new Match(options),director=new Director(match.initial,undefined,options.style)
const sound=new Foley()
sound.context={}
sound.play=score=>{sound.result=score}
const game={match,director,options,sound}
let seed=42
function screen(clip,rate,position=0,lineIndex=seed){
  const actors=castFor(clip,match.initial,seed)
  const places=staging(clip,seed)
  let runningTime=0
  if(clip.duo){
    const line=productionFor(options.style).conversation(...clip.duo)
    runningTime=3040+Math.max(line.line.length,line.reply?.length??0)*27
  }
  const sequence=sequenceFor(clip,options,lineIndex,undefined,seed)
  const theatre=Object.assign(Object.create(Theatre.prototype),{
    actors,places,clip,seed,sequence,runningTime,company:clip.ensemble===undefined?undefined:{},
  })
  const reel=Object.assign(Object.create(Library.prototype),{
    game,theatre,clip,seed,position,rate,lineIndex,style:options.style,subtitles:{set:nil,update:nil},
  })
  reel.exchange()
  sound.result=undefined
  reel.audio()
  return {score:sound.result??{hits:[]},seconds:theatre.duration/1000/rate,names:reel.names,sequence}
}
// Separate timing pass over the alternate endings, table rows, and named roles.
if(process.argv.includes('--rows')){
  const misses=[],empty=[],props=[],takes=[],bleed=[],missedLine=[],badTime=[]
  let cases=0,lines=0,marks=0
  for(const style of ['court','festival','modern','medieval']){
    options.style=style
    options.cheeky=options.language=true
    game.director=new Director(match.initial,undefined,style)
    const clips=availableClips(options)
    for(const c of clips){
      if(!(c.group==='stories'||c.personal||c.gag>=3||c.spectator))continue
      const count=Math.max(1,scriptsFor(c,options).length,c.serial?3:1)
      for(const current of [42,55])for(let i=0;i<count;i++){
        seed=current
        options.frequency='normal'
        const key=[style,c.id,seed,i]
        const {score,seconds,sequence}=screen(c,1,0,i)
        cases++
        for(const hit of score.hits){
          marks++
          if(!Number.isFinite(hit.at)||hit.at<0||hit.at>=seconds||hit.rate<=0)badTime.push([...key,hit.sound])
        }
        if(sequence){
          for(const [j,b] of sequence.beats.entries()){
            lines++
            const start=atLine(sequence,j)
            const seek=screen(c,1.5,start,i).score
            const all=score.hits.filter(h=>h.at*1000+1e-5>=b.start)
            if(seek.hits.length!==all.length)missedLine.push([...key,j,seek.hits.length,all.length])
            const voice=all.filter(h=>isVoice(h.sound)&&h.at*1000<b.start+b.duration)
            if(!voice.length)misses.push([...key,j])
            for(const h of voice){
              const end=1000*(h.at-(h.attack??0)*1.5+sample(h.sound,h.take).length/Hz/h.rate*1.5)
              if(end>b.start+b.duration+10)bleed.push([...key,j,h.sound,Math.round(end-b.start-b.duration)])
            }
          }
        }
        if(!c.personal){
          options.frequency='off'
          const melody=screen(c,1,0,i).score
          if(!melody.hits.length)empty.push(key)
          assert.ok(!melody.hits.some(h=>isVoice(h.sound)))
          const without=score.hits.filter(h=>!isVoice(h.sound))
          const accents=hits=>JSON.stringify(hits.map(h=>[h.sound,h.at,h.offset]))
          if(accents(without)!==accents(melody.hits))props.push(key)
          else if(JSON.stringify(without)!==JSON.stringify(melody.hits))takes.push(key)
        }
        options.frequency='normal'
      }
    }
  }
  console.log({cases,lines,marks})
  for(const [id,err] of Object.entries({misses,empty,props,takes,bleed,missedLine,badTime}))console.log(id,err.length,err.slice(0,5))
  writeFileSync(out+'/rows.json',JSON.stringify({cases,lines,marks,misses,empty,props,takes,bleed,missedLine,badTime},null,2))
  process.exit(0)
}
function inspect(tracks,seconds,loopWait){
  let peak=0,sum=0,tail=0,cut=0,latest=-1
  for(const track of tracks)for(let i=0;i<track.length;i++){
    const x=Math.abs(track[i])
    peak=Math.max(peak,x)
    if(i>=seconds*Hz)tail=Math.max(tail,x)
    if(i>=(seconds+loopWait/1000)*Hz)cut=Math.max(cut,x)
    if(x>.005)latest=Math.max(i,latest)
    sum+=x*x
  }
  return {peak,rms:Math.sqrt(sum/(seconds*Hz*2)),tail,cut,latest:latest/Hz}
}
function saveAudio(id,tracks){
  const length=tracks[0].length
  const pcm=Buffer.alloc(length*4)
  for(let i=0;i<length;i++)for(let c=0;c<2;c++)pcm.writeInt16LE(Math.round(tracks[c][i]*32767),4*i+2*c)
  writeFileSync(out+'/'+id+'.s16',pcm)
}
const selections=['n0','n6','n10','nxn','nxn-encore','nxn-story','nxb','a-farewell','a-lights-out','a-market-day','a-pas-de-deux','a-quiet-hours','a-summer-guest','solo-fizz','solo-port','solo-brio','solo-julep','slap','slap-return']
const data=[], lines=[], voiceMiss=[],overs=[], cutoffs=[], flat=[], overlap=[],signatures=new Map()
for(const chatter of [true,false]){
  options.frequency=chatter?'normal':'off'
  const clips=availableClips(options)
  for(const clip of clips){
    const id=clip.id
    const ref=screen(clip,1)
    const sequence=ref.sequence
    changeLocale('ru')
    assert.deepEqual(screen(clip,1).score,ref.score)
    changeLocale('en')
    if(!chatter&&sequence)assert.ok(!ref.score.hits.some(h=>isVoice(h.sound)),id)
    if(chatter&&sequence){
      for(const [i,beat] of sequence.beats.entries()){
        const from=atLine(sequence,i)
        const entered=screen(clip,1,from)
        const post=ref.score.hits.filter(h=>h.at*1000+1e-5>=beat.start)
        const hit=entered.score.hits
        if(hit.length!==post.length)console.log('Line boundary',id,i,hit.length,post.length)
        assert.equal(atBeat(sequence,from).line,i)
        const words=ref.score.hits.filter(h=>isVoice(h.sound)&&h.at*1000>=beat.start&&h.at*1000<beat.start+beat.duration)
        if(!words.length)voiceMiss.push([id,i])
        const cps=Math.max(beat.en.length,beat.ru.length)*1000/beat.duration
        lines.push({id,i,cps,ms:beat.duration,voices:words.map(h=>h.sound),text:beat.en})
      }
    }
    if(chatter){
      const key=ref.score.hits.map(h=>h.sound+'@'+(h.at/ref.seconds).toFixed(3)).join(',')
      if(!signatures.has(key))signatures.set(key,[])
      signatures.get(key).push(id)
    }
    for(const rate of (chatter?[1,1.5,.5,.25]:[1])){
      const {score,seconds,names}=rate===1?ref:screen(clip,rate)
      const tracks=stereo(score,0)
      const levels=inspect(tracks,seconds,interval(clip,true))
      if(chatter&&rate===1&&selections.includes(id))saveAudio(id,tracks)
      const roles=score.hits.filter(h=>isVoice(h.sound)).sort((a,b)=>a.at-b.at)
      if(sequence)for(let k=1;k<roles.length;k++){
        const a=roles[k-1],b=roles[k]
        const start=h=>h.at-(h.attack??0)
        const overlapMs=(start(a)+sample(a.sound,a.take).length/(Hz*a.rate)-start(b))*1000
        if(overlapMs>35)overlap.push({id,rate,a:a.sound,b:b.sound,overlapMs})
      }
      if(!levels.peak)flat.push({id,rate,chatter})
      if(levels.peak>.44)overs.push({id,rate,chatter,peak:levels.peak})
      if(levels.cut>.001)cutoffs.push({id,rate,chatter,cut:levels.cut})
      data.push({id,chatter,rate,seconds,group:clip.group,...levels,names,hits:score.hits.length,voices:roles.length})
    }
  }
}
let highest=(items,key)=>items.reduce((a,b)=>a[key]>b[key]?a:b)
const duplicate=[...signatures.values()].filter(s=>s.length>1)
const db=n=>(20*Math.log10(n)).toFixed(1)
const summary=[]
for(const rate of [.25,.5,1,1.5])for(const chatter of [true,false]){
  const group=data.filter(c=>c.rate===rate&&c.chatter===chatter)
  if(!group.length)continue
  const pk=highest(group,'peak'), hi=highest(group,'rms'), lo=group.filter(c=>c.rms).sort((a,b)=>a.rms-b.rms)[0]
  summary.push({rate,chatter,n:group.length,peak:db(pk.peak),loudest:pk.id,hiRms:db(hi.rms),hi:hi.id,loRms:db(lo.rms),lo:lo.id})
}
console.table(summary)
console.log('peak>.44',overs.length,'loop tail peak>.001',cutoffs.length,cutoffs.slice(0,10),'silent',flat.length,flat.slice(0,16))
console.log('same sound/time signature',duplicate.length,duplicate.slice(0,22))
console.log('previewed lines',lines.length,'without voices',voiceMiss.length,voiceMiss.slice(0,15),'fastest',highest(lines,'cps'))
console.log('adjacent voice sample overlap >35ms',overlap.length,overlap.sort((a,b)=>b.overlapMs-a.overlapMs).slice(0,8))
writeFileSync(out+'/levels.json',JSON.stringify({summary,duplicate,data,lines,voiceMiss,overs,cutoffs,flat,overlap},null,2))
