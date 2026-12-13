import test from 'node:test'
import assert from 'node:assert/strict'
import { Deliveries } from './index'
import type { Show } from '../../src/art/show'
import type { Match } from '../../src/game/match'
import type { Piece } from '../chess'

const pawn=(id:string,color:'w'|'b'='b'):Piece=>({color,id,role:'p'})

function fixture() {
  const timers=new Map<number,()=>void>()
  let serial=0
  const clock={
    setTimeout(f:()=>void,ms:number){
      assert.equal(ms,1750)
      timers.set(++serial,f)
      return serial
    },
    clearTimeout(n:number){timers.delete(n)}
  }
  const flights=new Set<Mock>()
  class Mock {
    dataset:Record<string,string>={}
    style:Record<string,string>={}
    classes=new Set<string>()
    classList={add:(s:string)=>this.classes.add(s),remove:(s:string)=>this.classes.delete(s)}
    constructor(readonly x=20){}
    last?:{cancel:()=>void,onfinish:null|(()=>void),end:string}
    setAttribute(){}
    append(token:Mock){flights.add(token)}
    remove(){flights.delete(this)}
    getBoundingClientRect(){return {left:this.x,top:20,width:44,height:44}}
    animate(frames:Keyframe[]){
      return this.last={cancel:()=>{},onfinish:null,end:String(frames.at(-1)?.transform)}
    }
  }
  const upper=new Mock(100),lower=new Mock(200),mini=new Mock(300),partner=new Mock(),table=new Mock()
  const setNear=(near:'w'|'b')=>{
    lower.dataset.color=near
    upper.dataset.color=near==='w'?'b':'w'
  }
  setNear('w')
  const doc={
    createElement:()=>new Mock(),
    querySelector:(s:string)=>s==='#other'?mini:s==='#partner'?partner:s==='#game'?table:
      [lower,upper].find(el=>s==='#pockets > [data-color="'+el.dataset.color+'"]')
  }
  const restore=['window','document'].map(k=>{
    const old=Object.getOwnPropertyDescriptor(globalThis,k)
    Object.defineProperty(globalThis,k,{value:k==='window'?clock:doc,configurable:true})
    return ()=>old?Object.defineProperty(globalThis,k,old):Reflect.deleteProperty(globalThis,k)
  })
  const match={view:0,positions:[0,1].map(()=>({pockets:{w:[],b:[]}}))} as unknown as Match
  const deliveries=new Deliveries()
  const route=()=>deliveries.arrange(match)
  const send=(to:0|1,piece:Piece,full=true,notify=true)=>{
    match.positions[to].pockets[piece.color].push(piece)
    const show={canvas:new Mock(),stage:{where:()=>({x:44,y:50})}} as unknown as Show
    deliveries.receive(match,to,piece,notify,full?{show,square:42}:undefined)
  }
  const lit=()=>[upper,lower,partner].filter(el=>el.classes.has('received'))
  const current=()=>[...flights].map(f=>f.dataset.parcel)
  return {match,deliveries,send,upper,lower,partner,flights,setNear,route,lit,current,timers,
    finish:()=>restore.forEach(f=>f())}
}

test('Opposite transfers redirect through a board change and a seat rotation',t=>{
  const f=fixture()
  t.after(f.finish)
  f.send(1,pawn('A:d7'))
  f.send(0,pawn('B:c2','w'))
  assert.deepEqual(f.lit(),[f.lower,f.partner])
  const [a,b]=f.flights
  const prior=a.last?.onfinish
  f.match.view=1
  f.route()
  assert.deepEqual(f.lit(),[f.upper,f.partner])
  assert.match(a.last!.end,/translate\(80px,/)
  assert.match(b.last!.end,/translate\(280px,/)
  f.setNear('b')
  f.route()
  assert.deepEqual(f.lit(),[f.lower,f.partner])
  assert.match(a.last!.end,/translate\(180px,/)
  prior?.()
  assert.deepEqual(f.current(),['A:d7','B:c2'])
  b.last?.onfinish?.()
  assert.deepEqual(f.current(),['A:d7'])
  assert.deepEqual(f.lit(),[f.lower,f.partner])
  f.timers.get(1)!()
  assert.deepEqual(f.lit(),[f.partner])
  assert.equal(f.flights.size,0)
  f.timers.get(2)!()
  assert.deepEqual(f.lit(),[])
})

test('Dropping one of two pawns interrupts only that flight and keeps the other receipt',t=>{
  const f=fixture()
  t.after(f.finish)
  f.send(1,pawn('A:d7'))
  f.send(1,pawn('A:e7'))
  assert.deepEqual(f.current(),['A:d7','A:e7'])
  f.match.positions[1].pockets.b.pop()
  f.route()
  assert.deepEqual(f.current(),['A:d7'])
  assert.deepEqual(f.lit(),[f.partner])
  assert.deepEqual([...f.timers.keys()],[1])
  f.match.positions[1].pockets.b.pop()
  f.route()
  assert.deepEqual(f.current(),[])
  assert.deepEqual(f.lit(),[])
  assert.equal(f.timers.size,0)
})

test('Reduced motion, opposite-team parcels and timeline resets keep independent cues',t=>{
  const f=fixture()
  t.after(f.finish)
  f.send(1,pawn('A:c7'),false)
  f.send(1,pawn('A:e7'),false)
  f.send(1,pawn('A:f2','w'),true,false)
  f.timers.get(1)!()
  assert.deepEqual(f.lit(),[f.partner])
  assert.deepEqual(f.current(),['A:f2'])
  f.match.view=1
  f.route()
  assert.deepEqual(f.lit(),[f.upper])
  f.timers.get(2)!()
  assert.deepEqual(f.lit(),[])
  f.send(0,pawn('B:e2','w'))
  assert.deepEqual(f.lit(),[f.partner])
  assert.equal(f.timers.size,2)
  f.deliveries.clear()
  assert.deepEqual(f.current(),[])
  assert.deepEqual(f.lit(),[])
  assert.equal(f.timers.size,0)
  f.route()
  assert.deepEqual(f.lit(),[])
})
