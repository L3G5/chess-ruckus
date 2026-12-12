import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, type Sound } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { personalLine } from '../foley/speech'
import { actors, levels, stereo } from '../ru-finale-foley/mix'
import { scorePersonal } from './index'
import { cues, db, ensemble, shows } from './rehearsal'

const board = shows(42,'board')
const hits = (id:string,sound:Sound) => cues(board.find(s=>s.id===id)!).filter(h=>h.sound===sound)
const marks = (id:string,sound:Sound) => hits(id,sound).map(h=>h.mark)

test('all 192 scores keep an identifiable prop sequence and exactly the same takes in mime',()=>{
  const patterns = new Set<string>()
  assert.equal(board.length,192)
  for(const show of board){
    const {name,era,beats,cast,ms,mix,id} = show
    const full = mix(), mime = mix(false)
    assert.deepEqual(full,mix(),id)
    assert.notDeepEqual(full.hits,scorePersonal(name,era,43,beats,cast,ms).hits,id)
    assert.deepEqual(mime.hits,full.hits.filter(h=>!isVoice(h.sound)),id)
    if(era==='court') assert.deepEqual(full,scorePersonal(name,'festival',42,beats,cast,ms))
    patterns.add(mime.hits.map(h=>h.sound).join(' '))
    for(const {start,duration} of beats) assert.ok(excerpt(mime,start,duration).hits.length,id)
    assert.ok(full.hits.every((h,i)=>!i || h.at>=full.hits[i-1].at),id)
  }
  assert.equal(patterns.size,192)
  const {beats,cast,ms} = board[0]
  for(const name of ['','unknown','constructor','__proto__'])
    assert.equal(scorePersonal(name,'modern',42,beats,cast,ms).hits.length,0)
})

test('the delayed solo can be cut, moved and mirrored without losing the first or last attack',()=>{
  const short = shows()
  for(const [n,s] of board.entries()){
    const score=s.mix()
    const byFrame = score.hits.map(h=>({...h,at:Math.round(h.at*Hz)}))
    const joined=s.beats.flatMap(({start,duration})=>excerpt(score,start,duration,-1).hits.map(h=>
      ({...h,at:Math.round((h.at+start/1000)*Hz),offset:-h.offset})))
    assert.deepEqual(joined,byFrame,s.id)
    const map = (show:typeof s)=>cues(show).map(({at,onset,end,before,after,...h})=>h)
    assert.deepEqual(map(s),map(short[n]),s.id)
    const last=s.beats[2], silence=4300
    const delayed=scorePersonal(s.name,s.era,42,[...s.beats.slice(0,2),{...last,start:last.start+silence}],
      s.cast,s.ms+silence)
    assert.equal(excerpt(delayed,last.start,silence).hits.length,0)
    const frames=(at:number)=>Math.round(at*Hz)
    const first=excerpt(score,last.start,last.duration)
    const later=excerpt(delayed,last.start+silence,last.duration)
    assert.deepEqual(first.hits.map(h=>({...h,at:frames(h.at)})),later.hits.map(h=>({...h,at:frames(h.at)})))
  }
})

test('at 1.5× all 15 partners in each company can answer and the named actor returns alone',t=>{
  let head=Infinity, tail=Infinity, gap=Infinity, count=0
  const pawn=actors.find(a=>a.role==='p')!
  for(let seed=0;seed<15;seed++)for(const s of shows(seed,1.5)){
    for(const pair of [s.cast,[s.cast[0],{name:pawn.name,role:'q'}] as const]){
      const parts=cues(s,pair)
      let prev=-1, last=-1
      for(const h of parts){
        head=Math.min(head,h.before)
        tail=Math.min(tail,h.after)
        if (!h.vocal) continue
        if(!ensemble(s.id,h.mark,prev)) gap=Math.min(gap,h.onset-last)
        prev=h.mark
        last=Math.max(last,h.end)
      }
      for(const [i,{speaker}] of s.beats.entries()){
        const {name,role}=pair[speaker]
        const notes=personalLine(role,name)!
        const pan=[-.32,.32,0][i]
        assert.ok(parts.some(h=>h.i===i&&h.vocal&&h.offset===pan&&notes.some(n=>n[0]===h.sound)),s.id+' '+name)
      }
      count++
    }
  }
  t.diagnostic(count+' scores. Minimum onset, tail clearance and vocal gap in ms '+[head,tail,gap].map(n=>n.toFixed(2)).join(', '))
  assert.ok(head>30&&tail>105&&gap>10)
})

test('a missing tick, a left half crown and a final catch leave different silences',()=>{
  assert.deepEqual(marks('court/Bolts','knock'),[.42,.68])
  assert.ok(hits('court/Dot','glass').every(h=>h.offset<0))
  assert.deepEqual(marks('court/Rita','spring'),[.42,1.17,2.33])
  assert.deepEqual(marks('court/Rita','clap'),[2.73])
  assert.deepEqual(marks('court/Oswald','stamp'),[.42,2.32,2.42,2.52])
  const hoops=hits('court/Dolly','string')
  assert.ok(hoops[0].offset<0 && hoops[1].offset>0)
  assert.deepEqual(hoops.slice(2).map(h=>[h.offset,h.rate]),hoops.slice(0,2).map(h=>[0,h.rate]))
})

test('three Las, two absent hoofbeats and a singer losing an octave',()=>{
  const family=hits('medieval/Basil','string').filter(h=>h.i===2)
  assert.deepEqual(family.map(h=>h.rate),[1.5,3,3])
  assert.deepEqual(marks('medieval/Art','knock'),[.29,.55,2.39])
  assert.deepEqual(marks('medieval/Art','wood'),[.42,.68,2.52])
  const [high,low]=hits('medieval/Velvet','hum').filter(h=>h.i===2)
  assert.equal(high.rate,2*low.rate)
  const [left,right]=hits('medieval/Bolts','hinge').filter(h=>h.i===2)
  assert.ok(left.offset<0 && right.offset>0)
})

test('seven forks leave one behind, the scanner sings bass and the market drops on the second hiccup',()=>{
  const forks=hits('modern/Gus','glass')
  assert.equal(forks.filter(h=>h.i===1).length,7)
  assert.equal(forks.filter(h=>h.i===2).length,1)
  const [a,b,c]=hits('modern/Lena','reverse')
  assert.equal(a.rate,b.rate)
  assert.equal(a.rate,c.rate*2)
  assert.deepEqual(hits('modern/Hector','hic').filter(h=>h.i!==1).map(h=>h.mark),[.42,.68])
  assert.deepEqual(marks('modern/Hector','descend'),[1.36])
  const final=cues(board.find(s=>s.id==='modern/Hector')!).at(-1)!
  assert.ok(final.mark<2.36)
})

test('both channels are silent at the cut even with the study reflections',t=>{
  let peak=0, count=0
  for(const show of shows(42,1.5))for(const voices of [false,true]){
    const full=show.mix(voices)
    const {start,duration}=show.beats[2]
    for(const part of [excerpt(full,0,start),excerpt(full,start,duration)]){
      const channels=stereo(part,show.cast[0].role==='p'?-1:1)
      const result=levels(channels,1000*part.seconds)
      assert.ok(result.peak>.018 && result.peak<.32,show.id+' '+result.peak)
      assert.equal(result.tail,0,show.id)
      assert.ok(channels.every(c=>c.length<=Math.round(Hz*part.seconds)),show.id)
      peak=Math.max(peak,result.peak)
      count++
    }
  }
  t.diagnostic(count+' isolated renders. Peak '+db(peak).toFixed(2)+' dBFS')
})
