import { launch, go } from '../critic-play/lab.mjs'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const dir='work/qa/screens/'
mkdirSync(dir,{recursive:true})
const standard='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const positions={
  pawn:[standard,'e4'],knight:[standard,'Nf3'],
  reply:['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1','e6'],
  long:['k7/1r5K/8/8/8/8/8/8 b - - 0 1','Rb1'],
  swap:['4k3/8/8/8/8/8/8/5KR1 w G - 0 1','O-O','chess960'],
  stay:['4k3/8/8/8/8/8/8/6KR w H - 0 1','O-O','chess960'],
  cross:['4k3/8/8/8/8/8/8/1K5R w H - 0 1','O-O','chess960'],
  promotion:['7k/1P6/8/8/8/8/8/7K w - - 0 1','b8=N'],
  drop:['4k3/8/8/8/8/8/8/4K3[N] w - - 0 1','N@c4','bughouse'],
  capture:['rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','exd5'],
}
await launch(async p=>{
  assert.equal(await p.evaluate(()=>game.options.zoomMoves),false)
  await p.keyboard.press('v')
  await p.locator('#notice').waitFor()
  assert.equal(await p.locator('dialog').isVisible(),false)
  await p.locator('button[data-do=settings]').click()
  await p.locator('[name=zoomMoves]').check()
  await p.locator('[name=autoZoom]').uncheck()
  await p.locator('button[data-do=apply]').click()
  assert.deepEqual(await p.evaluate(()=>[game.options.zoomMoves,game.options.autoZoom]),[true,false])
  for(const [name,style,side,portrait=true,speed='normal',enabled=true] of [
    ['pawn','court','w'],['reply','court','w'],['knight','medieval','w'],
    ['long','modern','b',false],['stay','court','w'],['swap','modern','w',false],
    ['cross','medieval','b'],['promotion','festival','w'],['drop','modern','w'],
    ['pawn','court','b',false,'fast'],['pawn','modern','w',true,'reduced'],
    ['pawn','court','w',true,'normal',false],['capture','court','w'],
  ]){
    const [fen,san,variant='standard']=positions[name]
    const frames=variant==='bughouse'?[fen,standard]:[fen]
    await p.setViewportSize(portrait?{width:390,height:844}:{width:1280,height:800})
    await go(p,{autoZoom:false,zoomMoves:enabled,style,speed,side,variant},frames,
      {noJobs:true,yaw:side==='b'?Math.PI:0,zoom:1.12})
    const info=await p.evaluate(san=>{
      const view=stage.view
      const m=game.match.legal.find(m=>rules.play(game.match.home,m).san===san)
      if(!m)throw Error('Cannot play '+san)
      game.play(0,m)
      game.jobs=[]
      game.bots.forEach(b=>b.cancel())
      const show=game.main,start=game.time
      const duration=show.finalTime-start
      for(const t of [.22,.35,.44,.49,.54,.62,.78]){
        game.time=start+t*duration
        show.tick(game.time)
        if(!show.tracking)continue
        for(const id of [show.playing.result.piece.id, m.castle?show.playing.before.board[m.rookFrom].id:undefined]){
          if(!id)continue
          const model=stage.actors.get(id).model
          const head=stage.project(model.head.getWorldPosition(model.root.position.clone()))
          if(head.x<0||head.x>stage.width||head.y<0||head.y>stage.height)throw Error(san+' actor off screen '+t)
        }
      }
      game.time=start+.45*duration
      show.tick(game.time)
      game.disposed=true
      return {tracking:show.tracking,duration,view,last:game.match.last(0).seed}
    },san)
    const expected=speed==='normal'&&enabled&&name!=='capture'
    assert.equal(info.tracking,expected,name)
    if(expected){
      assert.ok(Math.round(info.duration)>=1630)
      await p.screenshot({path:dir+'walk-'+name+'-'+style+'.png',animations:'disabled'})
    }
    const restored=await p.evaluate(()=>{
      game.disposed=false
      game.time=game.main.finalTime+1
      game.main.tick(game.time)
      requestAnimationFrame(game.loop)
      return {view:stage.view,freed:!game.main.tracking&&!game.main.busy}
    })
    assert.equal(restored.freed,true)
    assert.deepEqual(restored.view,info.view)
    await p.locator('#last').click()
    await p.locator('#preview').waitFor()
    const actual=await p.evaluate(()=>[game.menu.library.seed,game.menu.library.turn.result.san,game.match.turns.length])
    assert.deepEqual(actual,[info.last,san,1])
    await p.keyboard.press('Escape')
    console.log(name,style,speed,'duration',info.duration,'zoom',info.tracking,'replay passed')
  }
})
