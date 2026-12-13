import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseSquare as sq,toFen,type Move} from '../chess'
import {defaults} from '../../src/game/options'
import {Table,rulesFor,humans,type Seat} from '../../src/online/table'
import {newCode,pretty,readCode,invitation,token} from '../../src/online/invite'
const a=token(),b=token(),c=token()
const step=(from:string,to:string):Move=>({from:sq(from),to:sq(to)})
function play(t:Table,s:Seat,ply:number,move:Move){return t.act(s,{type:'play',ply,round:t.round,move})}

test('Invitation URLs carry the room only, never browser preferences or a past clip',()=>{
  for(let i=0;i<120;i++){
    const key=newCode()
    const url=invitation('https://example.org/game/?clip=nxq&language=1#unrelated',key)
    assert.equal(readCode(url),key)
    assert.equal(readCode(pretty(key).toLowerCase()),key)
    assert.equal(new URL(url).search,'')
    assert.equal(readCode(' '+pretty(key)+' '),key)
  }
  assert.equal(readCode(''),undefined)
  assert.equal(readCode('ABCD-ABCD-ABCDE-0I'),undefined)
})
test('Host is the only one who can start a full room, guest cannot start for them',()=>{
  const t=new Table(rulesFor({...defaults(),side:'b'}))
  assert.equal(t.act('Ab',{type:'start'}),'unavailable')
  assert.equal(t.arrive(a),'Aw')
  assert.equal(t.arrive(b),undefined)
  assert.equal(t.act('Aw',{type:'start'}),'unavailable')
  assert.equal(t.act('Ab',{type:'start'}),'ok')
  assert.equal(play(t,'Ab',0,step('e2','e4')),'stale')
  assert.equal(play(t,'Aw',0,step('e2','e5')),'illegal')
  assert.equal(t.match.turns.length,0)
  assert.equal(play(t,'Aw',0,step('e2','e4')),'ok')
  assert.equal(play(t,'Ab',1,step('e7','e5')),'ok')
  assert.equal(play(t,'Aw',0,step('g1','f3')),'stale')
  assert.equal(t.snapshot('Aw',1).events.length,1)
  assert.equal(t.act('Ab',{type:'resign',round:1}),'ok')
  assert.equal(t.match.outcome?.winner,'w')
  assert.equal(t.act('Aw',{type:'again',round:1}),'ok')
  assert.equal(t.round,1)
  assert.equal(t.act('Ab',{type:'again',round:1}),'ok')
  assert.equal(t.round,2)
  assert.match(t.match.exportMoves(),/\[Round "2"\]/)
  assert.equal(Table.restore(t.save()).match.exportMoves(),t.match.exportMoves())
  assert.equal(t.match.turns.length,0)
  assert.equal(t.act('Aw',{type:'resign',round:1}),'stale')
})
test('Four seats, simultaneous turns, identity-preserving drop, disconnect, rejoin, replacement and host reload',()=>{
  const t=new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'four'}))
  assert.equal(t.arrive(a),'Bb')
  assert.equal(t.act('Bb',{type:'seat',seat:'Ab'}),'ok')
  assert.equal(t.arrive(b),'Bb')
  assert.equal(t.arrive(c),'Bw')
  assert.equal(t.act('Aw',{type:'start'}),'ok')
  assert.equal(play(t,'Aw',0,step('e2','e4')),'ok')
  assert.equal(play(t,'Bw',0,step('e2','e4')),'ok')
  assert.equal(play(t,'Ab',1,step('d7','d5')),'ok')
  assert.equal(play(t,'Aw',2,step('e4','d5')),'ok')
  const drop:Move={from:null,to:sq('c6'),drop:'p',dropId:'A:d7'}
  t.depart('Ab')
  assert.deepEqual(t.snapshot('Aw').held,['Ab'])
  assert.equal(play(t,'Bb',1,drop),'stale')
  assert.equal(t.arrive(token()),undefined)
  assert.equal(t.arrive(a),'Ab')
  assert.equal(play(t,'Bb',1,drop),'ok')
  assert.equal(t.match.positions[1].board[sq('c6')]?.id,'A:d7')
  const r=Table.restore(JSON.parse(JSON.stringify(t.save())))
  assert.equal(r.ready,false)
  assert.deepEqual(r.match.positions.map(toFen),t.match.positions.map(toFen))
  assert.deepEqual(r.snapshot('Aw').events,t.snapshot('Aw').events)
  assert.equal(r.arrive(b),'Bb')
  assert.equal(r.arrive(c),'Bw')
  assert.equal(r.act('Aw',{type:'release',seat:'Ab'}),'ok')
  assert.equal(r.arrive(token()),'Ab')
  assert.equal(r.live,true)
  assert.equal(r.act('Bw',{type:'resign',round:1}),'ok')
  assert.deepEqual(r.match.outcome,{board:1,reason:'resign',winner:'b'})
  assert.equal(Table.restore(r.save()).match.resultTitle(),'Your team wins!')
})
test('Two vs bots reverses the human seat on B. A human or bot cannot move for the other.',()=>{
  for(const side of ['w','b'] as const){
    const t=new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'team',side}))
    const guest=t.arrive(a)!
    assert.equal(guest,side==='w'?'Bb':'Bw')
    assert.deepEqual(humans(t.rules),[t.rules.host,guest])
    t.act(t.rules.host,{type:'start'})
    const board=side==='w'?1:0
    assert.equal(t.bot(board===0?1:0,step('d2','d4')),false)
    assert.equal(t.bot(board,step('e2','e4')),true)
    assert.equal(t.bot(board,step('e7','e5')),false)
    assert.equal(play(t,side==='w'?guest:t.rules.host,1,step('e7','e5')),'ok')
  }
})
test('Shared state is restricted to chess inputs. In Chess960 both clients use exactly the host index.',()=>{
  const options={...defaults(),variant:'chess960' as const,index:3,language:true,cheeky:true,style:'modern',volume:.09,photos:'no'}
  const t=new Table(rulesFor(options))
  t.arrive(a)
  t.act('Aw',{type:'start'})
  const frame=t.snapshot('Ab')
  assert.deepEqual(Object.keys(frame.rules).sort(),['host','index','level','lineup','variant'])
  assert.equal(frame.rules.index,3)
  assert.equal(JSON.stringify(frame).includes(a),false)
  const castle=t.match.legal.find(m=>m.castle)!
  assert.equal(play(t,'Aw',0,castle),'ok')
  assert.equal(t.snapshot('Ab').events[0].move.castle,castle.castle)
})

test('only the invited guest can accept a proposed exchange of occupied seats before the match',()=>{
  const t=new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'four',side:'w'}))
  assert.deepEqual([a,b,c].map(key=>t.arrive(key)),['Bb','Ab','Bw'])
  assert.equal(t.act('Aw',{type:'swap',seat:'Ab'}),'unavailable')
  assert.equal(t.act('Ab',{type:'swap',seat:'Aw'}),'unavailable')
  assert.equal(t.act('Ab',{type:'swap',seat:'Bb'}),'ok')
  const {id}=t.snapshot('Bb').swap!
  assert.equal(t.act('Bw',{type:'accept',id}),'unavailable')
  assert.equal(t.act('Ab',{type:'accept',id}),'unavailable')
  assert.equal(t.act('Ab',{type:'decline',id}),'ok')
  assert.equal(t.act('Ab',{type:'swap',seat:'Bb'}),'ok')
  assert.equal(t.act('Bb',{type:'accept',id}),'stale')
  assert.equal(t.act('Bb',{type:'accept',id:t.snapshot('Bb').swap!.id}),'ok')
  assert.equal(t.find(a),'Ab')
  assert.equal(t.find(b),'Bb')
  assert.equal(t.act('Bw',{type:'swap',seat:'Bb'}),'ok')
  t.depart('Bw',true)
  t.arrive(c)
  assert.equal(t.snapshot('Bb').swap,undefined)
  assert.equal(t.act('Aw',{type:'start'}),'ok')
  assert.equal(t.act('Ab',{type:'swap',seat:'Bb'}),'unavailable')
})
