import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, type Sound } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { personalLine } from '../foley/speech'
import { courierBits } from '../ru-couriers'
import { levels, stereo } from '../ru-finale-foley/mix'
import type { Sheet } from '../ru-stage-foley'
import { exchanges } from '../ru-stage-foley/exchanges'
import { courierSheets } from './index'
import { cues, db, keys, shows } from './rehearsal'

const stage = shows()
const heard = (id:string) => cues(stage.find(show=>show.id===id)!)
const hits = (id:string, sound:Sound) => heard(id).filter(h=>h.sound===sound)
const marks = (id:string, sound:Sound) => hits(id,sound).map(h=>h.mark)

test('104 exchanges keep their individual prop rhythms when the voices are muted', ()=>{
  assert.deepEqual(Object.keys(courierSheets).sort(),keys.slice().sort())
  const textures = new Set<string>()
  for(const show of stage) {
    const {key,row,beats,id} = show
    assert.equal(courierSheets[key].length,courierBits[key].length)
    assert.equal(beats[0].speaker,courierBits[key][row][0])
    const mime = show.mix(false)
    const voiced = show.mix()
    assert.deepEqual(voiced,show.mix())
    assert.deepEqual(mime.hits,voiced.hits.filter(h=>!isVoice(h.sound)),id)
    assert.ok(mime.hits.length,id)
    textures.add(mime.hits.map(h=>h.sound).join(','))
  }
  assert.equal(textures.size,104)
})

test('30 personal returns and 8 delivery reprises keep the original prop and pitch but change its use', ()=>{
  const props = ([,...cues]:Sheet) => cues.filter(h=>!isVoice(h[1]))
  let pairs=0
  for(const {key,row,id} of stage){
    if(!key.startsWith('repeat') && key!=='deliverAgain') continue
    const first = key==='deliverAgain' ? exchanges.deliver[row]
      : courierSheets[key.replace('repeat','arrival') as keyof typeof courierSheets][row]
    const a = props(first), b = props(courierSheets[key][row])
    assert.ok(a.some(x=>b.some(y=>x[1]===y[1]&&x[3]===y[3])),id)
    assert.notDeepEqual(a.map(h=>h[1]),b.map(h=>h[1]),id)
    pairs++
  }
  assert.equal(pairs,38)
  const [large,lid] = hits('deliverAgain/0','glass')
  assert.ok(lid.rate>large.rate && large.offset>0 && lid.offset<0)
  assert.ok(hits('deliverAgain/2','squeak').at(-1)!.offset>.6)
  assert.ok(hits('deliverAgain/7','grunt').some(h=>h.offset>0))
})

test('props stay in place across the board clock and split playback with the seats reversed', ()=>{
  const props = (s:typeof stage[number])=>cues(s).map(({at,onset,end,...hit})=>hit)
  for(const [i,show] of shows(42,'board').entries()){
    assert.deepEqual(props(stage[i]),props(show),show.id)
    const score = show.mix()
    const both = score.hits.map(h=>({...h,at:Math.round(h.at*Hz)}))
    const split = show.beats.flatMap(({start,duration})=>
      excerpt(score,start,duration,-1).hits.map(h=>({...h,at:Math.round((h.at+start/1000)*Hz),offset:-h.offset})))
    assert.deepEqual(split,both,show.id)
  }
})

test('both companies can finish each line at double speed, including a pawn singing a new part', t=>{
  let shortest = Infinity, total = 0
  for(const promoted of [false,true]) for(let seed=0;seed<16;seed++) for(const show of shows(seed,2,promoted)){
    const notes = cues(show)
    let prev=0
    for(const h of notes){
      const {start,duration} = show.beats[h.i]
      shortest = Math.min(shortest,h.onset-start-3)
      if (h.vocal){
        shortest = Math.min(shortest,h.onset-prev,start+duration-h.end)
        prev=h.end
        total++
      }
    }
    for(const [line,{speaker}] of show.beats.entries()) {
      const {role,name} = show.pair[speaker]
      const voice = personalLine(role,name)!
      assert.ok(notes.some(h=>h.i===line&&h.offset===(speaker ? .32 : -.32)&&h.vocal&&voice.some(n=>n[0]===h.sound)),show.id+' '+name)
    }
  }
  assert.ok(shortest>5,'shortest gap '+shortest+' ms')
  t.diagnostic(total+' voice cues, minimum gap '+shortest.toFixed(2)+' ms')
})

test('left feet stay left, an autograph moves up, the mosquito gets a duet and the parking signal recedes', ()=>{
  assert.deepEqual(marks('arrivalP/1','wood'),[.34,.61,.88])
  assert.deepEqual(marks('repeatP/1','wood'),[1.15,1.36])
  assert.ok(hits('repeatP/1','wood').every(h=>h.offset<-.32))
  assert.ok(hits('arrivalN/3','skid').every(h=>h.offset<0))
  assert.ok(hits('repeatN/3','skid').every(h=>h.offset>0))
  assert.deepEqual(marks('arrivalQ/0','clap'),[1.316])
  assert.equal(hits('repeatQ/0','clap').length,0)
  const duet = hits('repeatQ/0','reverse')
  assert.ok(duet[0].rate<duet[1].rate && duet[1].mark>1.4)
  const signal = hits('entryCheckR/5','reverse')
  assert.equal(signal.length,4)
  assert.ok(signal.slice(1).every((h,i)=>h.offset<signal[i].offset))
  assert.ok(signal.at(-1)!.gain<signal[0].gain*.65)
  assert.deepEqual(marks('crownBack/5','grunt'),[1.538])
})

test('board and stage mixes leave room for moves and decay before the next voice', t=>{
  let peak=0, count=0, shortest=Infinity, longest=-Infinity
  for(const [clock,pan] of [[1,0],['board',-1],[2,1]] as const) for(const show of shows(42,clock)){
    const {id,beats,mix,ms}=show
    for(const voices of [true,false]){
      const tracks=stereo(mix(voices),pan)
      const result=levels(tracks,ms)
      assert.ok(result.peak>.035 && result.peak<.4 && result.tail<.003,id)
      assert.ok(result.rms>.0007 && result.rms<.033,id)
      assert.ok(tracks.every(c=>c[0]===0 && c.subarray(-32).every(x=>Math.abs(x)<.0001)),id)
      peak=Math.max(peak,result.peak)
      count++
    }
    if(clock!=='board')continue
    const {duration}=beats[0]
    const reply=Math.min(...cues(show).filter(h=>h.i===1).map(h=>h.onset))
    for(const channel of stereo(excerpt(mix(),0,duration,-1),pan)){
      let end=channel.length-1
      while(end>=0 && Math.abs(channel[end])<.001)end--
      const last=end*1000/Hz
      longest=Math.max(longest,last-duration)
      shortest=Math.min(shortest,reply-last)
      assert.ok(last<=duration+150 && last+90<reply,id)
    }
  }
  t.diagnostic(count+' stereo renders, peak '+db(peak).toFixed(2)+' dBFS, minimum reply gap '+shortest.toFixed(1)+' ms, end relative to caption '+longest.toFixed(1)+' ms')
})

test('each marked landing and midair catch coincides with a sound at the point of contact', async t=>{
  const { courierPose }=await import('../ru-courier-acting')
  const contacts = [
    ['deliverAgain',2,1,[.72]], ['deliverAgain',4,0,[.68]], ['deliverAgain',5,1,[1.49]],
    ['crownBack',0,0,[.312,.533,.75]], ['crownBack',2,0,[1.472]],
    ['arrivalP',1,0,[.34,.61,.88]], ['arrivalP',2,0,[1.43]], ['arrivalP',3,0,[.51]],
    ['arrivalP',4,0,[1.47]], ['repeatP',1,0,[1.15,1.36]], ['entryCheckP',0,0,[1.46]],
    ['entryCheckP',1,1,[.41,.65,1.12,1.29,1.42]],
    ['arrivalN',3,0,[1.422]], ['arrivalN',5,0,[.719]], ['repeatN',1,0,[1.46]],
    ['repeatN',2,0,[1.32]], ['repeatN',3,0,[.56]], ['entryCheckN',3,0,[1.238,1.458]], ['entryCheckN',5,0,[.35]],
    ['arrivalB',0,0,[.52,.746]], ['repeatB',0,0,[.486,.674,1.268]],
    ['repeatB',4,0,[1.413]], ['entryCheckB',2,1,[1.309,1.459]],
    ['arrivalR',1,0,[.419]], ['arrivalR',4,0,[.532]], ['entryCheckR',0,0,[.592,1.456]],
    ['entryCheckR',1,0,[1.249]], ['entryCheckR',3,1,[.406,.652]],
    ['entryCheckR',5,0,[.457,.853,1.225,1.514]], ['repeatQ',5,1,[1.357]],
  ] as const
  let total=0
  for(const [key,row,seat,marks] of contacts) for(const mark of marks){
    const id=key+'/'+row
    assert.ok(heard(id).some(h=>!h.vocal && h.mark===mark),id+' missing sound at '+mark)
    for(const seed of [0,42,99]){
      const lift=(time:number)=>{
        const line=time<1?0:1
        return courierPose(key,row,seat,line,time-line,seat?-1:1,seed).lift
      }
      assert.ok(lift(mark-.052)>lift(mark)+.01,id+' missed contact at '+mark)
    }
    total++
  }
  t.diagnostic(total+' contacts checked at three seeds')
})
