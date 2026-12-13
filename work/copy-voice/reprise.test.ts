import assert from 'node:assert/strict'
import test from 'node:test'
import { publicCast, castNames, heardHere, reprise, quoted } from '../../src/library/reprise'
import { previewLink, readScreening } from '../../src/library/links'
import { catalogue, castFor, linesFor, scriptsFor, firstReading, staging } from '../../src/library/catalogue'
import { auditions, audition, performer } from '../../src/library/rivals'
import { defaults } from '../../src/game/options'
import { startingBoards, type Turn } from '../../src/game/match'
import { Director } from '../writers-room'
import { productionFor } from '../eras'
import { createPosition, type Piece } from '../chess'
import { ru } from '../../src/i18n'

const clean=defaults()
const positions=startingBoards({...clean,variant:'bughouse'})
const company=new Director(positions)
const name=(p:Piece)=>company.actor(p).name
const origin='https://games.example/chess/?private=1&photo=42#board'
const clips=catalogue(false)
const find=(id:string)=>clips.find(c=>c.id===id)!
const player=(name:string)=>performer(name,positions)
const line=(piece:Piece,text:string)=>({name:name(piece),piece,text,move:9,language:false,cheeky:false})
const actor=player('Len'),target=player('Jem')
const cast={lead:actor,partner:target}
const joke=line(actor,'THAT one landed.')

test('a missed slap can be recalled by Len, by the exiting pawn or an onlooker',()=>{
  const clip=find('pxp')
  const book=productionFor('court').book
  for(const entry of [...book.rematch.slice(0,3),...book.interrupted]){
    const first=book.interrupted.includes(entry)?player('Pip'):entry.lead==='actor'?actor:target
    const remarks=[line(first,entry.line)]
    if(entry.reply)remarks.push(line(first===actor?target:actor,entry.reply))
    const live=reprise(clip,clean,cast,name,remarks)
    assert.equal(live.actionOnly,undefined)
    assert.equal(live.line,undefined)
    assert.deepEqual(castNames(clip,live.cast),['Len','Jem'])
    assert.ok(live.aside)
    const href=previewLink(origin,clip,clean.style,1638678810,live.line,live)!
    assert.deepEqual([...new URL(href).searchParams.keys()],['clip','set','take','cast','aside'])
    assert.doesNotMatch(href,/Len|Pip|Jem|landed|photo|private|#|%/)
    const replay=readScreening(href)!
    assert.equal(replay.aside,live.aside)
    assert.deepEqual(quoted(replay.aside),remarks.map(({text,name})=>({text,name})))
    assert.ok(quoted(replay.aside)!.every(l=>/[а-яё]/i.test(ru(l.text))))
    assert.deepEqual(publicCast(clip,[createPosition()],replay.cast),cast)
    assert.equal(previewLink(href,clip,replay.style,replay.seed,undefined,replay),href)
  }
})

test('the castling ticket pins the line about the summer residence, including who speaks first',()=>{
  const clip=find('castle')
  const leader=player('Edwin'),rook=player('Rita')
  const lines=[line(rook,'Your hiding place, sir.'),line(leader,'We prefer “summer residence.”')]
  const take=1797752358
  const credits=reprise(clip,clean,{lead:leader,partner:rook},name,lines)
  assert.deepEqual(credits,{line:1,cast:'0407'})
  const parsed=readScreening(previewLink(origin,clip,clean.style,take,credits.line,credits)!)!
  const actors=publicCast(clip,positions,parsed.cast)!
  assert.deepEqual(linesFor(clip,clean,parsed.line!).map(l=>[
    name(l.partner?actors.partner!:actors.lead),l.text]),lines.map(l=>[l.name,l.text]))
})

test('clean numbered lines are stable for all four sets, all moves, captures, castlings, promotions, drops and en passant',()=>{
  let readings=0
  for(const style of ['court','modern','medieval','festival'] as const){
    const options={...clean,style}
    for(const clip of clips.filter(c=>['moves','captures','specials'].includes(c.group)&&!c.react)){
      const parts=castFor(clip,positions,77)
      const entries=scriptsFor(clip,options)
      for(const [i,entry] of entries.entries()){
        const remarks=linesFor(clip,options,i).map(({text,partner})=>line(partner?parts.partner!:parts.lead,text))
        const live=reprise(clip,{...options,language:true,cheeky:true},parts,name,remarks)
        assert.equal(live.line,i,clip.id+' '+entry.line)
        assert.equal(live.aside,undefined)
        assert.deepEqual(publicCast(clip,positions,live.cast),parts)
        const index=live.line??firstReading(clip,options,77)
        assert.deepEqual(linesFor(clip,options,index).map(l=>l.text),remarks.map(l=>l.text))
        readings++
      }
    }
  }
  assert.ok(readings>3000)
})

test('the touring company can play a first-board gallery with their real voices and costumes',()=>{
  for(const {name:actor,role} of auditions()){
    const lead=player(actor)
    const clip=find(role+'0')
    const phrase=audition(actor,'modern').lines[1].line
    const ticket=reprise(clip,{...clean,style:'modern'},{lead},name,[line(lead,phrase)])
    assert.deepEqual(castNames(clip,ticket.cast),[actor])
    assert.ok(ticket.line!==undefined||quoted(ticket.aside)?.[0].text===phrase)
    assert.equal(publicCast(clip,[createPosition('chess960',3)],ticket.cast)!.lead.role,role)
  }
})

test('private lines and user data never become public quotations or stock actor numbers',()=>{
  const clip=find('pxp')
  for(const extra of [{language:true},{cheeky:true}]){
    assert.deepEqual(reprise(clip,clean,cast,name,[{...joke,...extra}]),{})
    const turn={remarks:[{...joke,...extra}]} as Turn
    assert.deepEqual(heardHere(turn,clip,clean),[])
  }
  const adult=productionFor('court').book.rematch.find(s=>s.language)!
  for(const sample of [{text:adult.line},{name:'My own name'},{text:'My own text'}, {text:'THAT one landed.<script>'}]){
    assert.deepEqual(reprise(clip,clean,cast,name,[{...joke,...sample}]),{actionOnly:true})
  }
  const turn={remarks:[joke]} as Turn
  assert.deepEqual(heardHere(turn,clip,{...clean,frequency:'off'}),[])
  for(const raw of ['#room','fred','../../','-123','1919','0809','1619','0004','6467','1314s','00000000.9999','z'.repeat(8000)]){
    const ticket=readScreening('https://example.org/?clip=pxp&set=modern&take=4&cast='+encodeURIComponent(raw)+'&aside='+encodeURIComponent(raw))!
    assert.deepEqual(ticket,{style:'modern',id:'pxp',seed:4})
    const href=previewLink(origin,clip,clean.style,72,undefined,{cast:raw,aside:raw})!
    assert.equal(href,'https://games.example/chess/?clip=pxp&set=court&take=72')
  }
  const stamp=reprise(clip,clean,cast,name,[joke])
  assert.ok(stamp.aside)
  const href=previewLink(origin,clip,'modern',72,0,stamp)!
  assert.equal(readScreening(href+'&aside='+stamp.aside)?.aside,undefined)
  assert.deepEqual(readScreening('https://example.org/?clip=who-len&cast=12&aside='+stamp.aside),{id:'who-len',seed:43,style:'court'})
})

test('Black can lead a studio move without moving a pawn backwards or castling on the wrong rank',()=>{
  for(const clip of clips.filter(c=>['moves','captures','specials'].includes(c.group)&&!c.react)){
    const white=staging(clip,42)
    const black=staging(clip,42,undefined,'b')
    for(const slot of ['from','to','other','otherTo'] as const)assert.equal(black[slot],white[slot]^56)
    assert.deepEqual(black.spec,white.spec)
    if(clip.role==='p'&&clip.special!=='drop')assert.ok(black.from>black.to)
    if(clip.castle)assert.equal(black.to>>3,7)
  }
})
