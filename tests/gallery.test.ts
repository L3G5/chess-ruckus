import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition, fromFen, legalMoves } from '../work/chess'
import { companyFor } from '../work/writers-room/cast'
import { scoreConversation } from '../work/foley/score'
import { movement } from '../src/art/show'
import { Match } from '../src/game/match'
import { defaults, type SetStyle } from '../src/game/options'
import { availableClips, castFor, clipFromTurn, linesFor, scriptsFor, staging } from '../src/library/catalogue'
import { cleanLine, findClips } from '../src/library/find'
import { previewLink, readScreening } from '../src/library/links'

const opts=defaults()
const clips=availableClips(opts)
const sets:SetStyle[]=['court','festival','modern','medieval']
const rivalries=clips.filter(c=>c.duo)

test('all 68 double acts use the named actors even after a back-rank shuffle',()=>{
  assert.equal(rivalries.length,68)
  for(const index of [0,4,74,333,514,518,734,959]){
    const initial=[createPosition('chess960',index),createPosition('bughouse',518,'B')]
    const company=companyFor(initial)
    for(const item of rivalries){
      const {lead,partner}=castFor(item,initial,7)
      assert.ok(partner)
      assert.notEqual(lead.id,partner.id)
      assert.deepEqual(item.duo,[company.get(lead.id)?.name,company.get(partner.id)?.name])
      for(const style of sets) {
        const lines=linesFor(item,{...opts,style},11)
        assert.deepEqual(lines.map(l=>l.partner),[false,true],item.id)
      }
    }
  }
})

test('either company can be previewed in Classic with voices from the right side of the stage',()=>{
  const initial=[createPosition()]
  for(const clip of rivalries){
    const {lead,partner}=castFor(clip,initial,15)
    assert.ok(partner)
    assert.equal(partner.role,clip.partner)
    const score=scoreConversation(lead.role,partner.role,42,3600)
    const left=score.hits.filter(hit=>hit.offset<0)
    const right=score.hits.filter(hit=>hit.offset>0)
    assert.ok(left.length>0&&right.length>0)
    assert.ok(left.every(h=>h.at>=0&&h.at<.45*score.seconds))
    assert.ok(right.every(h=>h.at>=.49*score.seconds&&h.at<.9*score.seconds))
  }
})

test('search covers routines, pairs, exchange text and names from the currently selected set',()=>{
  const matching=(query:string,style:SetStyle='court')=>findClips(clips,query,{...opts,style})
  assert.equal(matching('cArPet inspection')[0].clip.id,'rxq-encore')
  assert.deepEqual(matching('Knight takes Queen').map(r=>r.clip.id),['nxq','nxq-encore','nxq-story'])
  assert.deepEqual(matching('R x Q').map(r=>r.clip.id),['rxq','rxq-encore','rxq-story'])
  assert.equal(matching('castle').filter(r=>r.clip.castle).length,6)
  assert.deepEqual(matching('castle').filter(r=>r.clip.group==='stories').map(r=>r.clip.id),
    ['a-office-hours','a-short-or-long','bit-castle','bit-shuffle','t-snooze',
      'v-house-king','v-house-rook','v-house-swap','v-house-across','v-house-long','v-house-standard'])
  assert.deepEqual(matching('slap').slice(0,3).map(m=>m.clip.id),['slap','slap-clap','slap-return'])
  assert.deepEqual(matching('mock queen').slice(0,3).map(m=>m.clip.id),['mock','mock-crown','mock-bow'])
  assert.equal(matching('checkmate')[0].clip.id,'mate')
  assert.equal(matching('Len voice')[0].clip.id,'solo-len')
  assert.deepEqual(matching('castling'),matching('castle'))
  assert.equal(matching('Chess960 castle').length,11)
  assert.equal(matching('O-O').length,5)
  assert.equal(matching('0-0-0').at(0)?.clip.id,'castle-queen')
  assert.deepEqual(matching('O-O-O').map(r=>r.clip.id),
    ['castle-queen',...matching('O-O').slice(1).map(r=>r.clip.id)])
  assert.deepEqual(matching('О-О'),matching('O-O'))
  assert.deepEqual(matching('О-О-О'),matching('O-O-O'))
  assert.deepEqual(matching('0–О–O+'),matching('O-O-O'))
  for(const key of ['Л:Ф','Л : Ф','ЛхФ','Л×Ф','ладья:ферзь','ладья берёт ферзя'])
    assert.deepEqual(matching(key),matching('R x Q'),key)
  assert.equal(matching('e.p.').at(0)?.clip.id,'pass')
  assert.equal(matching('Art','medieval')[0].clip.duo?.[1],'Art')
  assert.equal(matching('len','modern')[0].clip.duo?.[0],'Len')
  assert.equal(matching('oswald len')[0].clip.id,'rival-len-oswald')
  assert.ok(matching('LEN restarting it','modern').some(r=>r.clip.id==='rival-len-oswald'))
  assert.equal(matching('LEN restarting it','medieval').length,0)
  assert.equal(matching('Pip & Vee')[0].clip.id,'rival-pip-vee')
  assert.equal(matching('I need a raise').find(r=>r.clip.id==='rival-len-sopra')?.line,0)
  assert.equal(matching('Aardvark1234').length,0)
  assert.equal(matching('royal apology').length,0)
  const silent={...opts,frequency:'off' as const}
  const playable=availableClips(silent)
  assert.equal(playable.some(c=>c.react==='talk'),false)
  assert.equal(findClips(playable,'entrance',silent).some(m=>m.line!==undefined),false)
  assert.equal(availableClips({...silent,antics:false}).some(c=>c.group==='antics'),false)
})

test('copy a chosen exchange only by its index in the clean edition',()=>{
  const origin='https://games.example/board/?cheeky=1&game=user'
  let altered=0,filtered=0
  for(const style of sets){
    const o={...opts,style,language:true}
    for(const clip of clips){
      const scripts=scriptsFor(clip,o)
      for(const [i,s] of scripts.entries()){
        const line=cleanLine(clip,o,i,548)
        const link=previewLink(origin,clip,style,548,line)!
        assert.ok(!link.includes('game=')&&!link.includes('cheeky='))
        if(s.language){
          assert.equal(line,undefined)
          filtered++
          continue
        }
        if(line!==undefined)altered++
        const data=readScreening(link)!
        const normal=linesFor(clip,{...opts,style},data.line??data.seed)
        assert.equal(normal[0].text,s.line)
      }
    }
  }
  assert.ok(filtered>0&&altered>0)
  assert.equal(readScreening(origin+'&clip=pxp&line=hello')?.line,undefined)
  assert.equal(readScreening(origin+'&clip=pxp&line=-1')?.line,undefined)
})

test('each special preview starts on the correct rank and recovers its exact live choreography',()=>{
  const demos:Record<string,string>={
    'castle':'4k3/8/8/8/8/8/8/4K2R w K - 0 1',
    'castle-queen':'4k3/8/8/8/8/8/8/R3K3 w Q - 0 1',
    'castle960':'4k3/8/8/8/8/8/8/5KR1 w G - 0 1',
    'castle960-king':'4k3/8/8/8/8/8/8/6KR w H - 0 1',
    'castle960-rook':'4k3/8/8/8/8/8/8/4KR2 w F - 0 1',
    'castle960-cross':'4k3/8/8/8/8/8/8/1K5R w H - 0 1',
    pass:'4k3/8/8/3Pp3/8/8/8/4K3 w - e6 0 1',
  }
  const specials=clips.filter(c=>c.special)
  assert.equal(specials.length,16)
  for(const clip of specials){
    const drop=clip.special==='drop'
    const variant=drop?'bughouse':clip.special==='castle960'?'chess960':'standard'
    const fen=drop?'4k3/8/8/8/8/8/8/4K3['+clip.role.toUpperCase()+'] w - - 0 1':
      clip.promotion?'4k3/3P4/8/8/8/8/8/4K3 w - - 0 1':demos[clip.id]
    const before=fromFen(fen,variant)
    const {spec,from,to,other,otherTo}=staging(clip,54)
    const move=legalMoves(before).find(m=>m.from===(drop?null:from)&&m.to===to&&
      m.promotion===clip.promotion&&(!clip.castle||(m.rookFrom===other&&m.rookTo===otherTo))&&
      (clip.special!=='enPassant'||m.capture===other))
    assert.ok(move,clip.id)
    const options={...opts,variant} as const
    const match=new Match(options,drop?[before,createPosition('bughouse',518,'B')]:[before])
    const turn=match.push(0,move,54)
    assert.equal(clipFromTurn(turn,options,clips).id,clip.id)
    const live=movement(turn,options,null)
    assert.equal(live.promotion,spec.promotion)
    assert.equal(live.stationary,spec.stationary)
    assert.equal(live.captured,spec.captured)
    assert.equal(live.special,spec.special)
    assert.ok(Math.abs(live.distance-spec.distance)<1e-8)
  }
})

test('every pawn stunt is addressed to the same side as the script',()=>{
  for(const clip of availableClips({...opts,cheeky:true}).filter(c=>['slap','rude','mock'].includes(c.id))){
    const {lead,partner}=castFor(clip,[createPosition()],7)
    assert.equal(lead.color===partner?.color,clip.id!=='slap')
  }
})

test('people can remember an object without knowing the title and with talk switched off',()=>{
  for(const frequency of ['normal','off'] as const){
    const options={...opts,frequency}
    const clips=availableClips(options)
    const lookup=(s:string)=>findClips(clips,s,options)
    for(const [id,queries] of Object.entries({
      p4:['рупором','пешка с рупором','мегаф','pawn with a megaphone','pawn рупор'],
      p5:['пешка в пачке','ballet','pawn in a tutu'],
      p8:['kettlebells','пешка с гирями'],
      p11:['пешка с дверями','pawn lift doors'],
      p10:['пешка в очках'],
      q6:['queen with a fan','ферзь с веером'],
      q2:['queen with flowers','королева с цветами'],
    })){
      for(const query of queries)assert.equal(lookup(query)[0]?.clip.id,id,query)
    }
    assert.deepEqual(lookup('шах и мат'),lookup('мат'))
    assert.deepEqual(lookup('check mate'),lookup('mate'))
    for(const query of ['мат','mate','шах']){
      const hits=lookup(query).map(r=>r.clip.id)
      assert.ok(!hits.includes('draw-insufficient'))
      assert.ok(!hits.includes('draw-stalemate'))
      assert.ok(!hits.includes('castle960'))
      assert.ok(hits.includes(query==='шах'?'alarm':'mate'))
    }
    const hits=lookup('пат').map(r=>r.clip.id)
    assert.ok(hits.includes('draw-stalemate'))
    assert.ok(!hits.includes('mock-yawn'))
  }
})
