import assert from 'node:assert/strict'
import test from 'node:test'
import {createPosition,fromFen,play} from '../work/chess'
import {companyFor} from '../work/writers-room/cast'
import {Director} from '../work/writers-room'
import {restPose,variantCount} from '../work/choreography'
import {productionFor} from '../work/eras'
import {defaults} from '../src/game/options'
import type { Turn } from '../src/game/match'
import { nextGag, playedGag, performance } from '../src/game/reactions'
import {alternatives,availableClips,castFor,linesFor,scriptsFor} from '../src/library/catalogue'
import {audition} from '../src/library/rivals'
import {posterPose,interval} from '../src/library/pace'

const options=defaults()
const initial=[createPosition('chess960',756),createPosition('bughouse',518,'B')]
const clips=availableClips(options)
const sets=['court','medieval','modern','festival'] as const

test('each of the 64 solos uses the correct character, biography and four lines across all sets',()=>{
  const solos=clips.filter(c=>c.solo)
  assert.equal(solos.length,64)
  assert.equal(new Set(solos.map(c=>c.solo)).size,64)
  assert.equal(availableClips({...options,frequency:'off'}).some(c=>c.solo),false)
  const company=companyFor(initial)
  const motions=new Set<string>()
  for(const clip of solos){
    const name=clip.solo!
    const {lead,partner}=castFor(clip,initial,42)
    assert.equal(partner,undefined)
    const person=company.get(lead.id)!
    assert.equal(person.name,name)
    assert.equal(lead.role,clip.role)
    for(const style of sets){
      const p=productionFor(style).performer(person)
      assert.equal(audition(name,style).bio,p.bio)
      const text=Array.from({length:4},(_,i)=>linesFor(clip,{...options,style},i)[0].text)
      assert.deepEqual(text,[p.sample,p.move,p.takes,p.exits])
    }
    for(const t of [0,1])assert.deepEqual(performance('talk',clip.role,32,t,1,undefined,name),restPose())
    motions.add(JSON.stringify([.35,.57,.76].map(t=>performance('talk',clip.role,32,t,1,undefined,name))))
  }
  assert.ok(motions.size>=32)
})

test('ten gags per pair rotate in games and the selected script follows the performed variation',()=>{
  const positions={
    slap: ['4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1',{from:12,to:28}],
    mock: ['4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1',{from:3,to:11}],
  } as const
  for(const kind of ['slap','mock'] as const)for(const style of sets){
    const [fen,move]=positions[kind]
    const before=fromFen(fen)
    const result=play(before,move)
    const log:Turn[]=[]
    for(let i=0;i<30;i++) {
      const o={...options,style}
      const scene=new Director(before,()=>0,style).afterMove(before,result,1,o,{draw:k=>nextGag(log,k,43)})!
      assert.equal(scene.stunt?.kind,kind)
      const reaction=playedGag(scene.stunt!)
      assert.notEqual(log.at(-1)?.reaction,reaction)
      const clip=clips.find(c=>c.id===reaction)!
      assert.equal(clip.gag,scene.stunt!.variant)
      assert.deepEqual(scene.lines.map(l=>l.text),linesFor(clip,o,0).map(l=>l.text))
      assert.ok(scriptsFor(clip,o).every(s=>!s.language))
      log.push({board:0,seed:43,before,result,positions:[result.position],scene,reaction})
      if((i+1)%10===0)assert.equal(new Set(log.slice(-10).map(t=>t.reaction)).size,10)
    }
    const last=log.pop()!
    assert.equal(nextGag(log,kind,43),last.scene!.stunt!.variant)
  }
})

test('Compare preserves both cast members and keeps adult material behind its controls',()=>{
  for(const clip of clips) {
    const group=alternatives(clip,clips)
    if(!group.length)continue
    const expected=castFor(clip,initial,4379)
    assert.equal(group.length,clip.group==='moves'?variantCount(clip.role):clip.promotion||clip.react==='draw'?4:clip.ensemble!==undefined?5:clip.group==='antics'?10:3)
    for(const c of group){
      assert.deepEqual(castFor(c,initial,4379),expected)
      assert.equal(!!c.flirt,false)
      assert.notEqual(c.react,'rude')
      assert.ok(posterPose(c)>0&&posterPose(c)<1)
      if(c.group==='moves')assert.ok(interval(c,false)<=400)
    }
  }
})
