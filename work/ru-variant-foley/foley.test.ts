import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, type Sound } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { personalLine } from '../foley/speech'
import { levels, reference, stereo } from '../ru-finale-foley/mix'
import { variantPose } from '../ru-variant-acting'
import type { VariantId } from '../russian-comedy/variants'
import { scoreVariant } from './index'
import { cues, db, median, shows } from './rehearsal'

const original = shows()
const part = (id:VariantId) => cues(original.find(s=>s.id===id)!)
const hits = (id:VariantId,sound:Sound) => part(id).filter(h=>h.sound===sound)
const marks = (id:VariantId,sound:Sound) => hits(id,sound).map(h=>h.mark)

test('every caption retains its named actor and stage position at double speed', t=>{
  let min = Infinity, turns = 0
  for(let seed=0;seed<32;seed++)for(const show of shows(seed,2)) {
    const notes = cues(show)
    let previous = 0
    for(const h of notes) {
      const {start,duration} = show.beats[h.i]
      min = Math.min(min,h.onset-start-3)
      if(h.vocal) {
        min = Math.min(min,h.onset-previous,start+duration-h.end)
        previous = h.end
      }
    }
    for(const [i,{speaker}] of show.beats.entries()){
      const {role,name}=show.pair[speaker]
      const voice = personalLine(role,name)!
      const pan = (speaker ? .57 : -.57)*.56
      assert.ok(notes.some(h=>h.i===i&&h.vocal&&h.offset===pan&&voice.some(n=>n[0]===h.sound)),show.id+' '+name)
      turns++
    }
  }
  assert.equal(turns,32*67)
  assert.ok(min>10,'minimum gap '+min+' ms')
  t.diagnostic('Shortest clearance '+min.toFixed(2)+' ms')
})

test('replay, chatter, individual captions and variable pauses preserve takes and contacts', ()=>{
  const scenes = new Set<string>()
  const slow = shows(42,.75,true)
  for(const [i,show] of original.entries()){
    const full = show.mix()
    const mime = show.mix(false)
    assert.deepEqual(show.mix(),full)
    assert.deepEqual(mime.hits,full.hits.filter(h=>!isVoice(h.sound)))
    scenes.add(mime.hits.map(h=>h.sound).join(','))
    const pattern = (s:typeof show) => cues(s).map(({at,onset,end,...cue})=>cue)
    assert.deepEqual(pattern(show),pattern(slow[i]))
    const whole = full.hits.map(h=>({...h,at:Math.round(h.at*Hz)}))
    const split = show.beats.flatMap(({start,duration})=>
      excerpt(full,start,duration).hits.map(h=>({...h,at:Math.round((start/1000+h.at)*Hz)})))
    assert.deepEqual(split,whole)
  }
  assert.equal(scenes.size,12)
})

test('the crown goes quiet under wool, a bucket bounces and the wrong collar has a buckle', ()=>{
  assert.deepEqual(marks('postcard-pawn','glass'),[3.28,3.49])
  assert.deepEqual(marks('postcard-pawn','knock'),[4.43,4.64])
  assert.deepEqual(marks('postcard-knight','wood'),[3.31,4.39,4.62])
  const rings = hits('postcard-knight','glass')
  assert.equal(rings[0].rate,rings[2].rate)
  assert.ok(rings[0].gain>rings[2].gain)
  assert.deepEqual(marks('postcard-again','shutter'),[4.34])
  assert.deepEqual(marks('postcard-again','stamp'),[4.72])
  for(const [id,seat,time] of [['postcard-again',0,4.72],['postcard-queen',1,5.887],['house-standard',0,3.498]] as const){
    const line = Math.floor(time)
    const lift = (dt:number)=>variantPose(id,seat,line,time+dt-line,42).lift
    assert.ok(lift(-.04)>lift(0)+.01,id)
    assert.ok(part(id).some(h=>h.mark===time&&Math.sign(h.offset)===(seat ? 1 : -1)))
  }
})

test('a bishop reads diagonally twice, a rook inspects the wall, a queen plucks an ear', ()=>{
  const paper = part('postcard-bishop').filter(h=>!h.vocal)
  const first = paper.filter(h=>h.i===3)
  const reprise = paper.filter(h=>h.i===5)
  assert.deepEqual(first.map(h=>h.mark),[3.18,3.44,3.482,3.73])
  assert.deepEqual(first.map(h=>[h.sound,h.offset]),reprise.map(h=>[h.sound,h.offset]))
  assert.ok(first[0].offset<first[1].offset&&first[1].offset<first[3].offset)
  assert.ok(reprise[0].mark>=5.21&&reprise[3].mark<=5.69)
  const oneBar = hits('postcard-rook','string').filter(h=>h.i===3)
  assert.deepEqual(oneBar.map(h=>h.mark),[3.16,3.42,3.42,3.68,3.68])
  assert.deepEqual(marks('postcard-rook','knock'),[5.25,5.45])
  assert.deepEqual(marks('postcard-queen','string'),[1.32,3.22,3.42])
  assert.deepEqual(marks('postcard-queen','cork'),[5.21])
  assert.deepEqual(marks('postcard-queen','spring'),[5.63])
})

test('two claps from the rook, an empty glass, three sunsets and two halves of a lullaby', ()=>{
  const [full,point,empty]=hits('house-king','glass')
  assert.equal(full.rate,point.rate)
  assert.ok(empty.rate>point.rate&&empty.mark===4.56)
  assert.deepEqual(marks('house-king','clap'),[2.956,3.125])
  assert.deepEqual(marks('house-king','cork'),[4.587,4.736,4.876])
  assert.deepEqual(marks('house-rook','ascend'),[3.235,3.515,3.815])
  assert.deepEqual(marks('house-rook','spring'),[3.365,3.665,3.983])
  const [a,b,c]=hits('house-rook','spring')
  assert.ok(a.rate>b.rate&&b.rate>c.rate)
  const music = hits('house-swap','string')
  assert.deepEqual(music.map(h=>h.rate),[1.5,1.25,1.5,1.25,1])
  assert.deepEqual(music.map(h=>Math.sign(h.offset)),[-1,1,-1,1,0])
})

test('the shears cut air, only one sneeze lands, and the king supplies his own meow', ()=>{
  assert.deepEqual(marks('house-across','shutter'),[5.31,5.53])
  assert.deepEqual(marks('house-across','paper'),[])
  const dust = part('house-long')
  const flight = dust.filter(h=>h.i===2&&!h.vocal)
  assert.deepEqual(flight.map(h=>h.mark),[2.63,2.63,2.724,2.84])
  assert.ok(flight[0].offset<0&&flight.at(-1)!.offset>0)
  assert.ok(flight.every((h,i)=>!i||h.offset>flight[i-1].offset))
  assert.equal(dust.at(-1)!.mark,4.28)
  assert.deepEqual(part('house-standard').filter(h=>h.i===5).map(h=>[h.mark,h.sound]),[
    [5.15,'reel'],[5.22,'squeak'],[5.41,'felt'],[5.77,'glove'],
  ])
})

test('unknown IDs and missing turns produce no stray accents', ()=>{
  const {id,beats,pair,ms} = original[0]
  for(const key of ['__proto__','constructor','missing','toString'])
    assert.equal(scoreVariant(key,19,beats,pair,ms).hits.length,0)
  for(const duration of [0,-1,NaN,Infinity])
    assert.equal(scoreVariant(id,19,beats,pair,duration).hits.length,0)
  assert.equal(scoreVariant(id,19,[],pair,ms).hits.length,0)
  const clipped=scoreVariant(id,19,beats.slice(0,2),pair,ms)
  assert.ok(clipped.hits.length&&clipped.hits.every(h=>h.at<beats[2].start/1000))
})

test('the stereo mix has headroom and matches established duets with and without chatter', t=>{
  let peak=0, tail=0, renders=0
  for(const voices of [true,false]){
    const baseline=median(reference(voices))
    const normal=[]
    for(const [seed,speed,pan,pause] of [
      [42,1,0,false],[43,1,0,false],[46,2,-1,false],[19,2,1,false],[9,.75,0,true],
    ] as const) for(const {id,mix,ms} of shows(seed,speed,pause)){
      const score=mix(voices)
      for(const h of score.hits)assert.ok(h.rate>.4&&h.rate<2.2&&h.gain>0&&Math.abs(h.offset)<.7,id)
      const tape=stereo(score,pan)
      const reading=levels(tape,ms)
      for(const side of tape)assert.ok(side[0]===0&&side.subarray(-32).every(x=>Math.abs(x)<.0001),id)
      assert.ok(reading.peak>.036&&reading.peak<.3&&reading.tail<.01,id)
      peak=Math.max(peak,reading.peak)
      tail=Math.max(tail,reading.tail)
      if(speed===1)normal.push(reading.rms)
      renders++
    }
    const diff=db(median(normal)/baseline)
    assert.ok(Math.abs(diff)<1)
    t.diagnostic('Median RMS '+(voices?'with':'without')+' voices vs. earlier duets '+diff.toFixed(2)+' dB')
  }
  t.diagnostic(renders+' stereo renders, peak '+db(peak).toFixed(2)+' dBFS, tail '+db(tail).toFixed(2)+' dBFS')
})
