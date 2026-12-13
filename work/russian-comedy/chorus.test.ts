import {strict as assert} from 'node:assert'
import test from 'node:test'
import { Director } from '../writers-room'
import { chorus, company } from './chorus'
import { situation } from './positions'
import { chorusBits } from '../ru-chorus'
import { nextEnsemble, type Turn } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import { ru } from '../../src/i18n'
import { alternatives, availableClips, castFor, linesFor, scriptsFor } from '../../src/library/catalogue'
import { supportingCast } from '../../src/library/ensemble'
import { createPosition, kingSquare } from '../chess'

test('a board rehearses all six crowd numbers, independent of the other table and rewinds',()=>{
  const {before,result}=situation('check')
  for(const seed of [1,0,42,-1312,1934506517]){
    const turns:Turn[]=[]
    for(let i=0;i<180;i++){
      const take=nextEnsemble(turns,0,result,seed)
      if(i>0)assert.notEqual(take,turns.at(-1)!.ensemble)
      const turn={board:0 as const,before,result,seed,ensemble:take,positions:[result.position]}
      turns.push({...turn,board:1})
      assert.equal(nextEnsemble(turns,0,result,seed),take)
      turns.push(turn)
      if(i%6===5){
        const block=turns.slice(-12).filter(t=>t.board===0)
        assert.equal(new Set(block.map(t=>t.ensemble)).size,6)
      }
      assert.equal(nextEnsemble(turns.slice(0,-1),0,result,seed),take)
    }
  }
  assert.equal(nextEnsemble([],0,situation('near').result,1),undefined)
})

for(const key of ['check','mate'] as const)test(key+' tour keeps the acting company, speaker order and all 20 readings',()=>{
  const {match,move,o,initial}=situation(key)
  const clips=availableClips(o)
  const turn=match.push(0,move,4)
  const {before,result}=turn
  const end=key==='mate'
  const {position,move:{to}}=result
  const king=position.board[kingSquare(position,position.turn)]!
  assert.equal(turn.ensemble,3)
  for(const {theme,take} of chorus){
    const {id,name}=company(take,end)
    const clip=clips.find(c=>c.id===id)!
    assert.equal(clip.ensemble,take)
    assert.ok(ru(name).startsWith(end?'Мат · ':'Шах · '))
    assert.equal(alternatives(clip,clips).length,5)
    const {lead,partner}=castFor(clip,initial,4,turn)
    assert.equal(lead.id,position.board[to]!.id)
    assert.equal(partner!.id,king.id)
    assert.equal(scriptsFor(clip,o).length,4)
    const extras=supportingCast(position,lead,king,4)
    assert.equal(extras.places.size,end?6:4)
    for(const id of extras.places.keys())assert.ok(position.board.some(p=>p?.id===id))
    const calls=(director:Director,ply:number,mute=false)=>director.afterMove(before,result,ply,
      {...o,frequency:mute?'off':'normal'},false,undefined,false,undefined,undefined,undefined,undefined,take)
    const companyRun=new Director(initial,()=>0)
    assert.equal(calls(new Director(initial,()=>0),1,true),null)
    for(const [n,[other,a,b,c,d]] of chorusBits[theme][key].entries()){
      const scene=calls(companyRun,n*5+1)
      assert.ok(scene?.chorus)
      assert.equal(scene.lines.length,2)
      assert.deepEqual(scene.lines.map(l=>l.speaker.id),other?[king.id,lead.id]:[lead.id,king.id])
      assert.deepEqual(scene.lines.map(l=>l.text),[b,d])
      assert.deepEqual(scene.lines.map(l=>ru(l.text)),[a,c])
      assert.deepEqual(linesFor(clip,o,n),[{partner:!!other,text:b},{partner:!other,text:d}])
      if(!end)assert.equal(calls(companyRun,n*5+2),null)
    }
    assert.ok(!calls(companyRun,27)?.chorus)
  }
})

test('replays never borrow survivors from the other table or invent extras for a bare king',()=>{
  for(const id of [0,3,174,518,959]){
    const position=createPosition('chess960',id)
    for(const clip of availableClips(defaults()).filter(c=>c.ensemble!==undefined)){
      for(let seed=0;seed<10;seed++){
        const {lead,partner}=castFor(clip,[position],seed)
        const cast=supportingCast(position,lead,partner!,seed)
        assert.equal(cast.places.size,6)
        const subset={...position,board:position.board.map(p=>p===lead||p===partner? p : null)}
        assert.equal(supportingCast(subset,lead,partner!,seed).wings,0)
      }
    }
  }
})

test('other dialogue keeps its turn during a special check and the antics switch hides group pieces',()=>{
  const {initial,before,result,o}=situation('fork')
  const play=new Director(initial,()=>0).afterMove(before,result,1,o,false,undefined,false,undefined,undefined,undefined,undefined,1)
  assert.ok(play&&!play.chorus)
  assert.ok(!availableClips({...o,antics:false}).some(c=>c.ensemble!==undefined))
  assert.equal(availableClips({...o,frequency:'off'}).filter(c=>c.ensemble!==undefined).length,14)
})
