import assert from 'node:assert/strict'
export function tests({go,click,drag,state,point,shot,press,human,wait,modal,choice,tap,hide,expectActors,result,say}){
  const b={variant:'bughouse'}
  const base='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  const pocket=(p,i)=>p.locator('[data-drop="'+i+'"]').evaluate(el=>el.click())
  return {
    'incoming capture should let CPU drop mate immediately':async p=>{
      const fens=['7k/8/8/6n1/5P2/8/1r6/2B1K3 w - - 0 1','8/5N2/8/n7/8/8/1b3rk1/RK6 b - - 0 1']
      await go(p,{...b,level:'strong'},fens)
      await p.evaluate(()=>{if(game.jobs[1])game.jobs[1].readyAt+=1300})
      await p.waitForFunction(()=>game.jobs[1]?.move||game.match.turns.length)
      const data=await p.evaluate(()=>{
        if(game.match.turns.length)return null
        const was=game.jobs[1].move
        game.touch(rules.parseSquare('f4'));game.touch(rules.parseSquare('g5'))
        const pos=game.match.positions[1]
        const can=rules.play(pos,{from:null,to:rules.parseSquare('c3'),drop:'n'})
        return {was,game:game.time,readyAt:game.jobs[1]?.readyAt,can:can.san,fen:rules.toFen(pos)}
      })
      say('After transfer',data)
      assert.ok(data)
      await p.waitForFunction(()=>game.match.moves(1).length>0)
      const played=await p.evaluate(()=>game.match.moves(1)[0].result.san)
      say('Actual ally move',played)
      assert.equal(played,'N@c3#')
    },
    'partner independently advances, pauses and undo holds redo':async p=>{
      await go(p,b)
      await p.waitForFunction(()=>game.match.moves(1).length===1)
      await click(p,'d2',.35)
      await p.keyboard.press('h')
      const before=await state(p)
      await p.waitForTimeout(3400)
      assert.deepEqual((await state(p)).turns,before.turns)
      await hide(p)
      await p.waitForFunction(()=>game.match.moves(1).length>=2)
      assert.equal((await state(p)).selected?.square,11)
      await click(p,'d4')
      await p.waitForFunction(()=>game.match.moves(0).length>=2)
      await human(p)
      const after=await state(p)
      await p.keyboard.press('u')
      const undone=await state(p)
      say('Undo',after.turns,undone.turns,undone.redo)
      assert.equal(undone.redo,true)
      await p.waitForTimeout(3000)
      const delayed=await state(p)
      say('After waiting',delayed.turns,delayed.redo)
      assert.equal(delayed.redo,true)
      await p.keyboard.press('y')
      assert.deepEqual((await state(p)).boards,after.boards)
    },
    'captured promotion, incoming reserve and duplicate role identity':async p=>{
      await go(p,b,['k3r3/8/8/8/8/8/8/4K3[PP] w - - 0 1','Q~r5k/8/8/8/8/8/8/7K b - - 0 1'],{noJobs:true})
      await pocket(p,1)
      const first=await state(p)
      assert.equal(first.selected.reserve.id,'A:@1')
      assert.deepEqual(first.active,['e2','e3','e4','e5','e6','e7'])
      await p.evaluate(()=>game.play(1,{from:57,to:56}))
      const reserve=await p.evaluate(()=>game.match.home.pockets.w)
      say('Reserve',reserve)
      assert.deepEqual(reserve[2],{id:'B:a8',color:'w',role:'p'})
      await click(p,'e4')
      await p.waitForFunction(()=>!game.main.busy&&!game.partner.busy)
      assert.equal(await p.evaluate(()=>game.match.moves(0)[0].result.piece.id),'A:@1')
      await expectActors(p)
      await p.keyboard.press('u')
      assert.deepEqual(await p.evaluate(()=>game.match.home.pockets.w),reserve)
      await pocket(p,2)
      await click(p,'e3')
      assert.equal(await p.evaluate(()=>game.match.moves(0)[0].result.piece.id),'B:a8')
      assert.equal((await state(p)).redo,false)
    },
    'partner mate outcome for white player':async p=>{
      await go(p,b,[base,'7k/8/5K2/8/8/8/8/8[Q] w - - 0 1'])
      await click(p,'e2',.4)
      const message=await result(p)
      const outcome=await state(p)
      say('Partner result',message,outcome)
      assert.match(message,/Rivals win/)
      assert.match(message,/partner board/)
      assert.equal(outcome.turn,'You lose')
      assert.equal(outcome.outcome.board,1)
      await hide(p)
      await click(p,'e3')
      assert.equal((await state(p)).turns.length,1)
      assert.equal((await state(p)).selected,null)
    },
    'partner mate outcome for black player':async p=>{
      await go(p,{...b,side:'b'},[base,'7k/8/5K2/8/8/8/8/8[Q] w - - 0 1'])
      const message=await result(p)
      const outcome=await state(p)
      say('Black player joy',message,outcome)
      assert.match(message,/You win!/)
      assert.match(message,/partner board/)
      assert.equal(outcome.turn,'You win')
      assert.equal(outcome.outcome.board,1)
      await expectActors(p)
    },
    'mate on home board via drop + takeback reverses delivery':async p=>{
      await go(p,b,['7k/8/5K2/8/8/8/8/8 w - - 0 1','Qr5k/8/8/8/8/8/8/7K b - - 0 1'],{noJobs:true})
      await p.evaluate(()=>game.play(1,{from:57,to:56}))
      await pocket(p,0)
      await click(p,'g7')
      assert.match(await result(p),/You win!/)
      assert.deepEqual((await state(p)).turns,['Rxa8','Q@g7#'])
      await modal(p,'moves')
      await modal(p,'undo')
      const reverted=await state(p)
      assert.equal(reverted.turns.length,1)
      assert.equal(reverted.outcome,undefined)
      assert.equal(await p.evaluate(()=>game.match.home.pockets.w[0].id),'B:a8')
      await expectActors(p)
    }
  }
}
