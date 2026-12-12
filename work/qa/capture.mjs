import {launch,go} from '../critic-play/lab.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('work/qa/screens',{recursive:true})
const openings={
  pawn:['rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','exd5'],
  horse:['r1bqkbnr/ppp1pppp/2n5/4N3/8/8/PPPP1PPP/RNBQKB1R w KQkq - 0 4','Nxc6'],
  castle:['4k2r/7p/8/8/8/8/8/4K2R w Kk - 0 2','Rxh7'],
  long:['r1bqkbnr/ppppppp1/2n5/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1','Rxh8'],
  royal:['rnbqkbnr/ppp1pppp/2N5/8/8/8/PPPP1PPP/R1BQKBNR w KQkq - 0 2','Nxd8'],
}
await launch(async p=>{
  for(const arg of process.argv.slice(2)) {
    const [name,style='court',tick='50',width='1280',height='800']=arg.split('-')
    await p.setViewportSize({width:+width,height:+height})
    const [fen,san]=openings[name]
    await go(p,{frequency:'off',style,speed:'normal'},[fen],{noJobs:true})
    await p.evaluate(({san,tick})=>{
      game.disposed=true
      game.play=game.play.bind(game)
      const move=game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
      if(!move)throw new Error('move '+san)
      const turn=game.match.push(0,move,3747)
      game.main.stage.markers.paint({last:move})
      const duration=game.main.move(turn,null,0)
      game.main.tick(duration*Number(tick)/100)
    },{san,tick})
    await p.screenshot({path:'work/qa/screens/capture-'+arg+'.png'})
    const result=await p.evaluate(()=>{
      const pos=stage.view,heading=stage.heading
      game.main.tick(4000)
      game.disposed=false
      requestAnimationFrame(game.loop)
      return {pos,heading,final:stage.view,reset:stage.heading,stats:stage.renderer.info.render}
    })
    console.log(arg,result)
    assert.deepEqual(result.pos,result.final)
    assert.equal(result.pos.yaw,result.reset)
  }
})
