import assert from 'node:assert/strict'
export function tests({go,click,drag,state,press,human,wait,modal,choice,tap,hide,expectActors,say}){
  return {
    'castle directly from the opening through the public setup panel':async p=>{
      await go(p,{speed:'normal',sound:false})
      for(const [index,king,rook,san] of [[3,'f1','g1','O-O'],[74,'d1','c1','O-O-O']]){
        await p.keyboard.press('n')
        await choice(p,'variant','chess960')
        await p.locator('#scharnagl').fill(''+index)
        await modal(p,'apply')
        const starting=(await state(p)).boards
        await click(p,king,.35)
        await click(p,rook,.35)
        await wait(p,2)
        await expectActors(p)
        const after=await state(p)
        say('Opening',index,after.turns)
        assert.equal(after.turns[0],san)
        await p.keyboard.press('u')
        assert.deepEqual((await state(p)).boards,starting)
        await p.keyboard.press('y')
        assert.deepEqual((await state(p)).boards,after.boards)
        await expectActors(p)
      }
    },
    'live bughouse opening with mixed clicks and drags':async p=>{
      await go(p,{speed:'fast',level:'intermediate',frequency:'often'})
      await p.keyboard.press('n')
      await choice(p,'variant','bughouse')
      await modal(p,'apply')
      let count=0
      for(let i=0;i<8;i++){
        await human(p)
        const move=await p.evaluate(i=>{
          const m=game.match, legal=m.legal
          const list=(i===0?legal.filter(t=>t.from===12&&t.to===28):[])
          const pick=list[0]||legal.find(t=>t.drop)||legal.find(t=>t.capture!==undefined)||legal.find(t=>t.to===35)||legal[(i*13)%legal.length]
          const move=rules.play(m.home,pick)
          return {from:pick.from===null?null:rules.squareName(pick.from),to:rules.squareName(pick.rookFrom??pick.to),san:move.san,promotion:pick.promotion,dropId:pick.drop?m.home.pockets[m.home.turn].findIndex(t=>t.role===pick.drop):null}
        },i)
        if(move.from===null){
          await press(p,'[data-drop="'+move.dropId+'"]')
          await click(p,move.to)
        }else if(i%2===0)await drag(p,move.from,move.to,.33)
        else {await click(p,move.from,.33);await click(p,move.to)}
        if(move.promotion)await modal(p,'promote-'+move.promotion)
        const observed=await p.evaluate(i=>{
          const m=game.match,all=m.positions.flatMap(pos=>[...pos.board.filter(Boolean),...pos.pockets.w,...pos.pockets.b])
          return {played:m.moves(0)[2*i]?.result.san,total:all.length,unique:new Set(all.map(p=>p.id)).size,partner:m.moves(1).length}
        },i)
        say({move,observed})
        assert.equal(observed.played,move.san)
        assert.equal(observed.total,64)
        assert.equal(observed.unique,64)
        count=observed.partner
        await p.waitForFunction(()=>game.match.outcome||game.match.playersTurn&&!game.main.busy)
        if((await state(p)).outcome)break
      }
      await hide(p)
      await expectActors(p)
      assert.ok(count>=1)
      say('Final moves',await p.evaluate(()=>[game.match.moves(0).map(t=>t.result.san),game.match.moves(1).map(t=>t.result.san)]))
    }
  }
}
