import assert from 'node:assert/strict'
import {launch,go,point,click,drag,state,shot,asSq} from './lab.mjs'
import {appendFileSync,writeFileSync} from 'node:fs'

const group=process.argv[2]||'standard'
const log='work/critic-play/screens/'+group+'.txt'
writeFileSync(log,'')
const say=(...x)=>{console.log(...x);appendFileSync(log,x.map(s=>typeof s==='string'?s:JSON.stringify(s)).join(' ')+'\n')}
const human=async p=>p.waitForFunction(()=>game.match.playersTurn&&!game.main.busy&&!game.tween)
const hide=async p=>{if(await p.locator('#modal').isVisible())await p.keyboard.press('Escape')}
const press=async(p,sel)=>await p.locator(sel).click({timeout:5000})
const tap=async(p,command)=>await press(p,'#game :not(dialog) > button[data-do="'+command+'"]:not(dialog *)')
const modal=async(p,command)=>await press(p,'dialog [data-do="'+command+'"]')
const choice=async(p,field,value)=>await press(p,'dialog [data-field="'+field+'"][data-value="'+value+'"]')
const wait=async(p,min)=>await p.waitForFunction(min=>game.match.turns.length>=min&&!game.main.busy,min)
const result=async p=>{await p.waitForSelector('#modal.result',{timeout:5000});return p.locator('#modal').innerText()}
const expectActors=async p=> {
  await p.waitForFunction(()=>!game.main.busy&&!game.partner?.busy&&!game.main.dirty&&!game.partner?.dirty)
  const d=await p.evaluate(()=>game.match.positions.flatMap((pos,i)=>{
    const actors=(i?game.partner:game.main).stage.actors
    const diffs=pos.board.flatMap((piece,sq)=>{
      if(!piece)return []
      const actor=actors.get(piece.id)
      return actor&&actor.model.piece.role===piece.role&&actor.square===sq&&actor.model.root.visible?[]:[{sq,piece,actor:actor?.model.piece,actual:actor?.square,visible:actor?.model.root.visible}]
    })
    if(pos.board.filter(Boolean).length!==actors.size)diffs.push({total:pos.board.filter(Boolean).length,actors:actors.size})
    return diffs
  }))
  assert.deepEqual(d,[])
}
const cases={
  standard: {
    'classic mouse + CPU + undo/redo + clocks':async p=>{
      await go(p,{level:'strong',speed:'normal'})
      await click(p,'e2',.35)
      await click(p,'e4')
      await p.keyboard.press('h')
      const pause=await p.evaluate(()=>[game.time,game.match.turns.length,game.main.busy,game.paused])
      await p.waitForTimeout(1900)
      const pause2=await p.evaluate(()=>[game.time,game.match.turns.length,game.main.busy,game.paused])
      say('Clock',pause,pause2)
      assert.deepEqual(pause,pause2)
      await hide(p)
      await wait(p,2)
      const two=await state(p)
      assert.equal(two.turns[0],'e4')
      await expectActors(p)
      await tap(p,'undo')
      assert.equal((await state(p)).turns.length,0)
      await p.keyboard.press('h')
      await modal(p,'redo')
      await wait(p,2)
      assert.deepEqual((await state(p)).boards,two.boards)
      await expectActors(p)
      await p.keyboard.press('u')
      await drag(p,'d2','d4',.35)
      assert.equal((await state(p)).turns[0],'d4')
      assert.equal((await state(p)).redo,false)
      await wait(p,2)
      say('Lines',two.turns,(await state(p)).turns)
    },
    'keyboard movement, cancellation and control focus':async p=>{
      await go(p)
      await p.locator('#board').focus()
      await p.keyboard.press('Enter')
      assert.equal((await state(p)).selected?.square,12)
      await p.keyboard.press('Escape')
      assert.equal((await state(p)).selected,null)
      for(const key of ['Enter','ArrowUp','ArrowUp','Space'])await p.keyboard.press(key)
      assert.equal((await state(p)).turns[0],'e4')
      await wait(p,2)
      await p.keyboard.press('f')
      await p.keyboard.press('ArrowDown')
      assert.equal(await p.evaluate(()=>game.input.focused),36)
      await p.keyboard.press('r')
      await p.keyboard.press('ArrowDown')
      assert.equal(await p.evaluate(()=>game.input.focused),28)
    },
    'classic black opening + reset and drag':async p=>{
      await go(p,{side:'b',level:'strong'})
      await human(p)
      const opening=await state(p)
      assert.equal(opening.turns.length,1)
      assert.equal(opening.view.yaw,Math.PI)
      await drag(p,'e7','e5',.38)
      await wait(p,3)
      assert.equal((await state(p)).turns[1],'e5')
      await p.keyboard.press('u')
      assert.deepEqual((await state(p)).boards,opening.boards)
      await drag(p,'e4','h3',0,0,'right')
      assert.notEqual((await state(p)).view.yaw,Math.PI)
      await p.keyboard.press('r')
      assert.equal((await state(p)).view.yaw,Math.PI)
      await click(p,'g8',.5)
      await click(p,'f6')
      assert.equal((await state(p)).turns[1],'Nf6')
      await wait(p,3)
      await expectActors(p)
    },
    'resign before move, rematch, resign when busy':async p=>{
      await go(p,{speed:'normal'})
      await tap(p,'resign')
      await modal(p,'giveup')
      assert.match(await result(p),/You resigned/)
      await modal(p,'again')
      assert.equal((await state(p)).outcome,undefined)
      await p.evaluate(()=>{game.play(0,{from:12,to:28});document.querySelector('[data-do=resign]').click()})
      await modal(p,'giveup')
      assert.match(await result(p),/You resigned/)
      await hide(p)
      await p.waitForTimeout(1800)
      const end=await state(p)
      say('After resign',end)
      assert.equal(end.turns.length,1)
      assert.equal(end.turn,'You lose')
      await expectActors(p)
    },
    'reset mid-CPU via new game menu':async p=>{
      await go(p,{level:'strong',speed:'normal'})
      await click(p,'c2',.45)
      await click(p,'c4')
      await p.keyboard.press('n')
      await choice(p,'variant','chess960')
      const field=p.locator('#scharnagl')
      await field.fill('960')
      await modal(p,'apply')
      assert.equal(await p.evaluate(()=>game.menu.open),true)
      await field.fill('518')
      await modal(p,'apply')
      await p.waitForTimeout(1800)
      const fresh=await state(p)
      say('Fresh board',fresh)
      assert.equal(fresh.turns.length,0)
      assert.deepEqual(fresh.boards,['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w HAha - 0 1'])
      await expectActors(p)
    }
  },
  specials:{
    'white underpromotion, cancel, result, undo + redo':async p=>{
      await go(p,{speed:'fast'},['1B6/6P1/5N1k/8/8/5KR1/4n3/8 w - - 0 1'])
      await click(p,'g7',.33)
      await click(p,'g8')
      await p.waitForSelector('#modal.promote')
      await hide(p)
      assert.equal((await state(p)).turns.length,0)
      await click(p,'g8')
      await modal(p,'promote-n')
      assert.match(await result(p),/You win!/)
      assert.deepEqual((await state(p)).turns,['g8=N#'])
      await expectActors(p)
      await modal(p,'moves')
      await modal(p,'undo')
      await human(p)
      await expectActors(p)
      await p.keyboard.press('y')
      assert.deepEqual((await state(p)).turns,['g8=N#'])
      await p.waitForFunction(()=>!game.main.dirty)
      await expectActors(p)
    },
    'black capture promotion & a-file friendly choice':async p=>{
      for(const role of ['b','q','r','n']){
        await go(p,{side:'b',speed:'fast'},['7k/8/8/8/8/8/1p6/R6K b - - 0 1'])
        await drag(p,'b2','a1',.35,.4)
        await modal(p,'promote-'+role)
        await wait(p,1)
        const turn=await p.evaluate(()=>{const r=game.match.turns[0].result;return[r.san,r.position.board[0],r.captured]})
        say('Promotion',turn)
        assert.equal(turn[1].role,role)
        assert.equal(turn[1].id,'A:b2')
        assert.equal(turn[2].id,'A:a1')
        await hide(p)
      }
    },
    'en passant identity and removal + pinned en passant':async p=>{
      await go(p,{speed:'fast'},['rnbqkbnr/1pp1pppp/p7/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3'])
      await click(p,'e5',.35)
      await click(p,'d6')
      await wait(p,1)
      assert.equal((await state(p)).turns[0],'exd6')
      assert.equal(await p.evaluate(()=>game.match.turns[0].result.captured.id),'A:d5')
      await wait(p,2)
      await expectActors(p)
      await go(p,{},['4k3/8/8/r4pPK/8/8/8/8 w - f6 0 1'])
      await click(p,'g5',.4)
      assert.deepEqual((await state(p)).active,['g6'])
      await click(p,'f6')
      assert.equal((await state(p)).turns.length,0)
    },
    'Chess960 castling swap, stationary rook/king, ordinary king step and castle sharing destination':async p=>{
      for(const [rank,from,to,expected] of [['4K2R','e1','h1','O-O'],['5KR1','f1','g1','O-O'],['6KR','g1','h1','O-O'],['4KR2','e1','f1','O-O'],['5K1R','f1','g1','Kg1'],['5K1R','f1','h1','O-O'],['1K5R','b1','h1','O-O'],['RK6','b1','a1','O-O-O'],['2RK4','d1','c1','O-O-O']]){
        await go(p,{variant:'chess960'},['4k3/8/8/8/8/8/8/'+rank+' w '+(expected==='O-O-O'?'Q':'K')+' - 0 1'])
        await click(p,from,.38)
        await click(p,to,.32)
        const pos=await state(p)
        say('960',rank,from,to,pos.turns[0])
        assert.equal(pos.turns[0],expected)
        await wait(p,2)
        await expectActors(p)
      }
    },
    'Chess960 black stationary king and swapping queen side via drag':async p=>{
      for(const [rank,from,to] of [['2rk4','d8','c8'],['r1k5','c8','a8']]){
        await go(p,{variant:'chess960',side:'b'},[rank+'/8/8/8/8/8/8/4K3 b q - 0 1'])
        await drag(p,from,to,.45,.35)
        assert.equal((await state(p)).turns[0],'O-O-O')
        await wait(p,2)
        await expectActors(p)
      }
    },
    'Result button before automatic dialog':async p=>{
      await go(p,{speed:'normal'},['7k/5Q2/5K2/8/8/8/8/8 w - - 0 1'])
      await click(p,'f7',.33)
      await click(p,'g7')
      await tap(p,'resign')
      assert.match(await result(p),/You win!/)
      await hide(p)
      await p.waitForTimeout(4500)
      say('Result reopened',await p.locator('#modal').isVisible())
      assert.equal(await p.locator('#modal').isVisible(),false)
    }
  }
}
await launch(async p=>{
  let pass=0,fail=0
  const custom=process.argv[3]
  const tools={go,click,drag,state,point,shot,press,human,wait,modal,choice,tap,hide,expectActors,result,say}
  const tests={}
  for(const g of group.split('+')) Object.assign(tests,cases[g]||(await import('./'+g+'.mjs')).tests(tools))
  for(const [name,test] of Object.entries(tests)){
    if(custom&&!name.includes(custom))continue
    say('Testing',name)
    try {await hide(p);await test(p);say('PASS');pass++}
    catch(error){
      say('FAIL',String(error.stack),await state(p))
      await shot(p,group+'-fail'+(++fail))
      await hide(p)
    }
  }
  say({pass,fail})
  if(fail)process.exitCode=1
})
