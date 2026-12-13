import {test} from 'node:test'
import assert from 'node:assert/strict'
import {availableClips,clipFromTurn,castFor} from '../../src/library/catalogue'
import {previewLink,readScreening} from '../../src/library/links'
import {heardHere,reprise,castNames} from '../../src/library/reprise'
import {canonical,excerpt,sameTake} from '../../src/library/saved'
import {Director} from '../writers-room'
import {jumps} from '../move-trail/fixture'
import {laterEnding} from '../../src/library/timeline'
import {endings,excerptFor,latest,series,studioEnding,dialogue} from '../russian-comedy/serials'

test('a recorded wordless capture keeps its cast and no reading number',()=>{
  const {match,options}=jumps()
  const turn=match.turns[4]
  assert.equal(turn.result.san,'Nxe5')
  const clip=clipFromTurn(turn,options,availableClips(options))
  const cast=castFor(clip,match.initial,turn.seed,turn)
  const company=new Director(match.initial)
  const name=(p:typeof cast.lead)=>company.actor(p).name
  const ticket=reprise(clip,options,cast,name,heardHere(turn,clip,options))
  assert.equal(ticket.wordless,true)
  assert.equal(ticket.line,undefined)
  assert.deepEqual(castNames(clip,ticket.cast),[name(cast.lead),name(cast.partner!)])
  const url=previewLink('https://games.example/chess/?invite=friend#private',clip,options.style,turn.seed,ticket.line,ticket)!
  assert.deepEqual([...new URL(url).searchParams.keys()],['clip','set','take','cast','wordless'])
  assert.doesNotMatch(url,/Nxe5|private|friend|Brio|photo|#/)
  const take=readScreening(url)!
  assert.deepEqual(take,canonical({...take,photo:'data:',name:'real person'}))
  assert.equal(take.wordless,true)
  assert.equal(excerpt({take,clip}),undefined)
  assert.ok(!sameTake(take,{...take,wordless:undefined}))
})

test('words, an aside, and a silent performance cannot be combined on a saved card',()=>{
  const base={id:'pxp',style:'court',seed:44,wordless:true}
  assert.deepEqual(canonical(base),base)
  for(const row of [{line:0},{aside:'305a9b0c.12'},{wordless:'1'},{wordless:2},{id:'s-elastic'},{id:'rude'},{id:'t-compartment'}])
    assert.equal(canonical({...base,...row}),undefined)
  const url='https://games.example/?clip=pxp&set=court&take=44&wordless=1'
  assert.deepEqual(readScreening(url),base)
  assert.equal(readScreening(url+'&line=0')?.wordless,undefined)
  assert.equal(readScreening(url+'&aside=305a9b0c.12')?.wordless,undefined)
  assert.equal(readScreening(url.replace('=1','=yes'))?.wordless,undefined)
  assert.equal(readScreening(url.replace('pxp','s-elastic'))?.wordless,undefined)
})

test('all 54 public endings keep the closing words and exact acting seed even after a two-line game',()=>{
  let count=0
  for(const id of series.keys())for(const outcome of endings(id)){
    for(const seed of [0,77,0xffffffff]){
      const final={moment:outcome,seed}
      const opening={id,steps:[{moment:'setup' as const,seed:42}]}
      assert.equal(studioEnding(opening),undefined)
      assert.equal(studioEnding({id,steps:[...opening.steps,{moment:'middle',seed:42}]}),undefined)
      const card=studioEnding({id,steps:[...opening.steps,final]})!
      const run=excerptFor(id,card.seed,card.row)
      assert.equal(run.steps.length,3)
      assert.deepEqual(latest(run),final)
      assert.deepEqual(dialogue(id,latest(run).moment),dialogue(id,outcome))
    }
    count++
  }
  assert.equal(count,54)
})

test('a chapter can only reach a finale heard later by the same actor on the same board',()=>{
  const {match,options}=jumps()
  const first=match.turns[2],mid=match.turns[6],finish=match.turns[16]
  assert.equal(laterEnding(match.turns,first,options),finish)
  assert.equal(laterEnding(match.turns,mid,options),finish)
  assert.equal(laterEnding(match.turns,finish,options),undefined)
  assert.equal(laterEnding(match.turns,mid,{...options,frequency:'off'}),undefined)
  assert.equal(laterEnding(match.turns.slice(0,16),mid,options),undefined)
  assert.equal(laterEnding([first,{...finish,board:1}],first,options),undefined)
  finish.remarks=[]
  assert.equal(laterEnding(match.turns,first,options),undefined)
})
