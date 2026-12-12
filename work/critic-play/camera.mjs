import assert from 'node:assert/strict'
export function tests({go,click,drag,state,point,shot,press,human,wait,modal,choice,tap,hide,expectActors,result,say}){
  return {
    'drag highlight obeys drop, click-through behind queen':async p=>{
      const fens=['3R4/6k1/8/8/3q4/8/8/7K w - - 0 1']
      for(const [elevation,target,height,expected] of [[54,'d5',0,'Rd5'],[46,'d5',0,'Rd5'],[29,'d5',0,'Rd5'],[54,'d4',.74,'Rxd4']]){
        await go(p,{},fens,{yaw:0,elevation:elevation*Math.PI/180})
        const a=await point(p,'d8',.35),b=await point(p,target,height)
        await p.mouse.move(a.x,a.y)
        await p.mouse.down()
        await p.mouse.move(b.x,b.y,{steps:3})
        const hover=await p.evaluate(()=>rules.squareName(game.hover))
        await p.mouse.up()
        const played=(await state(p)).turns[0]
        say({elevation,target,hover,played})
        assert.equal(hover,target)
        assert.equal(played,expected)
      }
    },
    'low camera pawn e2/e3 and diagonal':async p=>{
      for(const [yaw,elevation] of [[0,29],[0,35],[0,38],[45,29],[315,29],[90,29]]){
        await go(p,{},undefined,{yaw:yaw*Math.PI/180,elevation:elevation*Math.PI/180})
        await click(p,'e2',.3)
        const sel=(await state(p)).selected
        await click(p,'e3')
        const played=(await state(p)).turns[0]
        say({yaw,elevation,sel,played})
        assert.equal(played,'e3')
      }
    },
    'start-state full sweep of hand and legal target centers':async p=>{
      await go(p)
      const data=await p.evaluate(()=>{
        const result=[]
        const resolve=(sq,h=0)=>{const {x,y}=stage.where(sq,h);return game.input.resolve(x,y)}
        for(const elevation of [29,38,46,54,65,80]){
          const diff={elevation,count:0,floor:0,chest:0,head:0,move:0,examples:[]}
          const yaws=Array.from({length:24},(_,i)=>i*Math.PI/12)
          for(const yaw of yaws){
            stage.orient(yaw,elevation*Math.PI/180)
            const info=game.match.home.board
            for(let sq=0;sq<64;sq++){
              if(!info[sq]||info[sq].color!=='w') continue
              const note=(k,actual,sq)=>{
                if(actual===sq) return
                diff[k]++
                if(diff.examples.length<5)diff.examples.push([k,yaw*180/Math.PI,rules.squareName(sq),rules.squareName(actual)])
              }
              diff.count++
              game.activeMoves.clear()
              note('floor',resolve(sq),sq)
              note('chest',resolve(sq,.32),sq)
              note('head',resolve(sq,.62),sq)
              const moves=game.match.legal.filter(m=>m.from===sq)
              for(const m of moves)game.activeMoves.set(m.to,[m])
              for(const m of moves)note('move',resolve(m.to),m.to)
            }
          }
          result.push(diff)
        }
        game.activeMoves.clear()
        return result
      })
      for(const row of data) say(row)
      assert.equal(data.reduce((sum,row)=>sum+row.floor+row.move,0),0)
    },
    'reserve UI use and live actor transfer':async p=>{
      await go(p,{variant:'bughouse'},['k3r3/8/8/8/8/8/8/4K3[PP] w - - 0 1','Q~r5k/8/8/8/8/8/8/7K b - - 0 1'],{noJobs:true})
      await press(p,'[data-drop="1"]')
      await click(p,'e3')
      assert.equal(await p.evaluate(()=>game.match.moves(0)[0].result.piece.id),'A:@1')
      await p.keyboard.press('u')
      await p.evaluate(()=>{game.jobs=[];game.bots.forEach(b=>b.cancel());game.play(1,{from:57,to:56})})
      await press(p,'[data-drop="2"]')
      await click(p,'e2')
      assert.equal(await p.evaluate(()=>game.match.moves(0)[0].result.piece.id),'B:a8')
    },
    'partner expansion should prevent clicks behind board':async p=>{
      await go(p,{variant:'bughouse'})
      await click(p,'a2',.35)
      await press(p,'#partner-expand')
      const target=await point(p,'a4')
      const area=await p.evaluate(()=>[document.querySelector('#partner').getBoundingClientRect().toJSON(),document.querySelector('#board').getBoundingClientRect().toJSON()])
      say({target,area})
      await shot(p,'expanded')
      await p.mouse.click(target.x,target.y)
      await p.keyboard.press('Escape')
      const after=await state(p)
      say('Expanded action',after)
      assert.equal(await p.evaluate(()=>game.match.moves(0).length),0)
    },
    'partner label reset':async p=>{
      await go(p,{variant:'bughouse'})
      await press(p,'#partner-expand')
      await p.keyboard.press('Tab')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'partner-expand')
      await p.keyboard.press('n')
      assert.equal(await p.locator('#modal').isVisible(),false)
      await p.keyboard.press('Escape')
      await p.keyboard.press('n')
      await modal(p,'apply')
      const expanded=await p.evaluate(()=>document.querySelector('#game').classList.contains('expanded'))
      const label=await p.locator('#partner-expand').getAttribute('aria-label')
      say({label,expanded})
      assert.equal(expanded,false)
      assert.match(label,/Enlarge/)
    }
  }
}
