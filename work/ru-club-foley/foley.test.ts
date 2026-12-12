import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, type Sound } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { personalLine } from '../foley/speech'
import { levels, stereo } from '../ru-finale-foley/mix'
import { clubSheets } from './index'
import { landings, height } from './contacts'
import { cues, db, keys, shows } from './rehearsal'

const stage = shows()
const part = (id:string) => cues(stage.find(s=>s.id===id)!)
const hits = (id:string,sound:Sound) => part(id).filter(h=>h.sound===sound)
const marks = (id:string,sound:Sound) => hits(id,sound).map(h=>h.mark)

test('every scene keeps its actors, prop takes and rhythm when the board clock stretches a caption', ()=>{
  const sounds = new Set<string>()
  const board = shows(42,'board')
  assert.deepEqual(Object.keys(clubSheets),keys)
  for (const [i,show] of stage.entries()) {
    const full = show.mix()
    const mime = show.mix(false)
    assert.deepEqual(full,show.mix())
    assert.deepEqual(mime.hits,full.hits.filter(h=>!isVoice(h.sound)))
    assert.ok(mime.hits.length,show.id)
    sounds.add(mime.hits.map(h=>h.sound).join(','))
    const pattern = (s:typeof show) => cues(s).map(({at,onset,end,...h})=>h)
    assert.deepEqual(pattern(show),pattern(board[i]))
    // Split and mirror the score as for a board with its two actors reversed.
    const score = board[i].mix()
    const notes = score.hits.map(h=>({...h,at:Math.round(h.at*Hz)}))
    const split = board[i].beats.flatMap(({start,duration})=>
      excerpt(score,start,duration,-1).hits.map(h=>({...h,at:Math.round((start/1000+h.at)*Hz),offset:-h.offset})))
    assert.deepEqual(split,notes)
  }
  assert.equal(sounds.size,72)
})

test('at double speed both turns still fit, including a promoted pawn singing the queen’s part', t=>{
  let shortest = Infinity, total = 0
  for (const promoted of [false,true]) for (let seed=0;seed<16;seed++) for (const show of shows(seed,2,promoted)){
    const notes = cues(show)
    let last = 0
    for(const h of notes) {
      const {start,duration} = show.beats[h.i]
      shortest = Math.min(shortest,h.onset-start-3)
      if(h.vocal){
        shortest = Math.min(shortest,h.onset-last,start+duration-h.end)
        last = h.end
      }
    }
    for (const [i,{speaker}] of show.beats.entries()){
      const {name,role} = show.pair[speaker]
      const voice = personalLine(role,name)!
      const x = speaker ? .32 : -.32
      assert.ok(notes.some(h=>h.i===i&&h.vocal&&h.offset===x&&voice.some(n=>n[0]===h.sound)),show.id+' '+name)
      total++
    }
  }
  assert.equal(total,4608)
  assert.ok(shortest>3,'shortest clearance '+shortest+' ms')
  t.diagnostic('Shortest clearance '+shortest.toFixed(2)+' ms')
})

test('both tiptoe steps, all five clops and a startled retreat land with the actors', ()=>{
  for(const [key,row,seat,marks] of landings) for(const t of marks){
    const id = key+'/'+row
    assert.ok(part(id).some(h=>!h.vocal&&h.mark===t&&Math.sign(h.offset)===(seat?1:-1)),id)
    for(const seed of [0,42,99]){
      const lift = (at:number)=>height(key,row,seat,at,seed)
      assert.ok(lift(t-.053)>lift(t)+.01,id)
    }
  }
  assert.deepEqual(marks('pin/3','knock'),[.33,.66,.97,1.15,1.31])
  assert.deepEqual(marks('pin/3','glass'),[1.44])
  assert.deepEqual(marks('early/2','wood'),[1.18])
  assert.deepEqual(marks('early/2','knock'),[1.42])
})

test('each ear pops once, the fourth fist stops short and the queen interrupts on three', ()=>{
  const [far,near] = hits('twins/4','cork')
  assert.equal(far.mark,1.24)
  assert.equal(near.mark,1.44)
  assert.ok(far.offset>near.offset && near.offset>0 && far.rate<near.rate)
  assert.deepEqual(marks('twins/1','shutter'),[.47,1.33])
  assert.deepEqual(marks('mirror/4','wood'),[.44,.65,1.15])
  assert.deepEqual(marks('mirror/4','felt'),[1.32])
  assert.deepEqual(marks('battery/3','knock'),[.37,.73])
  assert.deepEqual(marks('battery/3','stamp'),[1.08])
  assert.deepEqual(marks('battery/3','glass'),[1.08])
})

test('the salt flies past the catcher, the lunch queue recedes and the horse waits for its shoe', ()=>{
  const route = (id:string) => part(id).filter(h=>!h.vocal)
  const salt = route('connected/1')
  assert.ok(salt[0].offset<0 && salt[0].offset<salt[1].offset && salt[1].offset<salt[2].offset && salt[2].offset>.5)
  const queue = route('openFile/2')
  assert.ok(queue.slice(1).every((h,i)=>h.offset<queue[i].offset))
  assert.ok(queue.at(-1)!.gain<.73*queue[0].gain)
  const shoe = part('rim/0')
  const ping = shoe.at(-1)!
  assert.ok(ping.mark===1.55 && ping.sound==='glass' && ping.offset<-.65)
  assert.ok(ping.onset-Math.max(...shoe.slice(0,-1).map(h=>h.end))>500)
  assert.deepEqual(marks('opposition/5','hinge'),[1.277])
  assert.equal(hits('opposition/5','hinge')[0].offset,0)
})

test('stereo board and library renders keep enough headroom and stop cleanly', t=>{
  let peak = 0, count = 0
  for (const [speed,pan] of [[1,0],['board',-1],[2,1]] as const) for(const s of shows(42,speed)){
    for(const voices of [false,true]) {
      const sound = s.mix(voices)
      const data = stereo(sound,pan)
      const result = levels(data,s.ms)
      assert.ok(result.peak>.035&&result.peak<.4&&result.tail<.003,s.id)
      assert.ok(result.rms>.0007&&result.rms<.033,s.id)
      assert.ok(data.every(x=>x[0]===0 && x.subarray(-32).every(v=>Math.abs(v)<.0001)),s.id)
      peak = Math.max(peak,result.peak)
      count++
    }
  }
  t.diagnostic(count+' stereo renders, peak '+db(peak).toFixed(2)+' dBFS')
})

test('a first-line contact can ring over the caption change and still leave silence for the reply', t=>{
  let longest = 0, shortest = Infinity
  for (const s of shows(42,'board')){
    const {duration} = s.beats[0]
    const first = excerpt(s.mix(),0,duration,-1)
    const next = Math.min(...cues(s).filter(h=>h.i===1).map(h=>h.onset))
    for (const track of stereo(first,-1)){
      let end = track.length-1
      while(end>=0 && Math.abs(track[end])<.001)end--
      const ms = end*1000/Hz
      longest = Math.max(longest,ms-duration)
      shortest = Math.min(shortest,next-ms)
      assert.ok(ms<=duration+150 && ms+90<next,s.id)
    }
  }
  t.diagnostic('Longest decay after caption '+longest.toFixed(2)+' ms, shortest gap '+shortest.toFixed(2)+' ms')
})
