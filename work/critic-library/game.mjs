import {start,go,shot,dest} from './start.mjs'
import {writeFileSync} from 'node:fs'
const openings={
  pawn:['rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','exd5'],
  knight:['rnbqkbnr/ppp1pppp/2N5/8/8/8/PPPP1PPP/R1BQKBNR w KQkq - 0 2','Nxd8'],
  royal:['rnbqkbnr/pppppppp/2B5/8/8/8/PPPP1PPP/RN1QKBNR w KQkq - 0 2','Bxd7'],
  rook:['r1bqkbnr/ppppppp1/2n5/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1','Rxh8'],
  queen:['rnbqkbnr/pppppppp/7Q/8/8/8/PPPP1PPP/RN1BKBNR w KQkq - 0 2','Qxh7'],
  kp:['r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3','Nxe5'],
  pass:['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','exd6'],
  long:['rnbqk1nr/ppppp1pp/8/8/8/8/PPPPPbPP/RNBQKBNR b KQkq - 0 1','Bxg1'],
  near:['rnbqk1nr/ppppp1pp/8/8/8/8/PPPPPnPP/RNBQKBNR b KQkq - 0 1','Nxd1'],
  promo:['rnbqkbnr/1Ppppppp/8/8/8/8/P1PP1PPP/RNBQKBNR w KQkq - 0 2','bxa8=Q']
}
await start(async p=>{
 for(const [width,height,style,examples] of [
  [1280,800,'court',Object.keys(openings)],
  [390,844,'medieval',['royal','rook','knight','queen','near','long','pass']],
  [390,844,'modern',['royal','rook','knight','queen','near','long','pass']]
 ]){
  await p.setViewportSize({width,height})
  for(const name of examples) {
   const [fen,san]=openings[name]
   await go(p,{frequency:'off',style,speed:'normal'},[fen])
   const record=await p.evaluate(({san,width})=>{
    game.disposed=true
    const move=game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
    if(!move){game.disposed=false;requestAnimationFrame(game.loop);return }
    const turn=game.match.push(0,move,43)
    game.main.stage.markers.paint({last:move})
    const duration=game.main.move(turn,null,0)
    const ticks=[.28,.445,.52,.65,.8]
    const sheet=document.createElement('canvas')
    const h=221,w=Math.round(stage.width/stage.height*h)
    sheet.width=w*ticks.length
    sheet.height=h
    const g=sheet.getContext('2d')
    g.fillStyle='#22160b'
    g.fillRect(0,0,sheet.width,sheet.height)
    for(const [i,t] of ticks.entries()){
      game.main.tick(duration*t)
      g.drawImage(document.querySelector('#board'),w*i,0,w-1,h-1)
    }
    game.main.tick(duration*.48)
    return {duration,img:sheet.toDataURL().split(',')[1]}
   },{san,width})
   if(!record){console.warn('No move ',san);continue}
   console.log('game',name,width,style,record.duration)
   writeFileSync(dest+'game-'+name+'-'+style+'.png',Buffer.from(record.img,'base64'))
   if(['royal','queen','rook','near'].includes(name))await shot(p,'scene-'+name+'-'+style)
   await p.evaluate(()=>{
    game.main.tick(4000)
    game.disposed=false
    requestAnimationFrame(game.loop)
   })
  }
 }
})
