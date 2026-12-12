import {start,go,dest} from './start.mjs'
import {writeFileSync} from 'node:fs'
const openings={
  queen:['rnbqkbnr/pppppppp/7Q/8/8/8/PPPP1PPP/RN1BKBNR w KQkq - 0 2','Qxh7'],
  king:['8/6kp/8/8/7q/7K/4P3/8 w - - 0 2','Kxh4'],
  queen2:['rnbqkbnr/pppppppp/3Q4/8/8/8/PPPP1PPP/RN1BKBNR w KQkq - 0 2','Qxd7'],
  rook:['r1bqkbnr/ppppppp1/2n5/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1','Rxh8'],
  knight:['rnbqkbnr/ppp1pppp/2N5/8/8/8/PPPP1PPP/R1BQKBNR w KQkq - 0 2','Nxd8'],
  near:['rnbqk1nr/ppppp1pp/8/8/8/8/PPPPPnPP/RNBQKBNR b KQkq - 0 1','Nxd1'],
  long:['rnbqk1nr/ppppp1pp/8/8/8/8/PPPPPbPP/RNBQKBNR b KQkq - 0 1','Bxg1'],
  pass:['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','exd6'],
}
await start(async p=>{
 for(const [width,height,style] of [[1280,800,'court'],[390,844,'medieval']]){
   await p.setViewportSize({width,height})
   await go(p,{frequency:'off',style,speed:'normal'})
   const img=await p.evaluate(({openings})=>{
    game.disposed=true
    const close=stage.closeup.bind(stage)
    const angles=[.55,.87,1.09,1.34]
    const h=237,w=Math.round(stage.width/stage.height*h)
    const sheet=document.createElement('canvas')
    sheet.width=w*angles.length
    sheet.height=h*Object.keys(openings).length
    const g=sheet.getContext('2d')
    g.fillStyle='#22160b'
    g.fillRect(0,0,sheet.width,sheet.height)
    for(const [j,[fen,san]] of Object.values(openings).entries()){
      stage.sync({board:[]},new Map())
      game.begin(game.options,new Map(),[rules.fromFen(fen)])
      game.jobs=[];game.bots.forEach(b=>b.cancel())
      const move=game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
      if(!move)continue
      const turn=game.match.push(0,move,43)
      game.main.stage.markers.paint({last:move})
      const duration=game.main.move(turn,null,0)
      for(const [i,v] of angles.entries()){
        stage.closeup=(p,h,e,y,w)=>{
          const from=move.from,to=move.to
          const side=Math.atan2((to&7)-(from&7),(from>>3)-(to>>3))
          const n=Math.max(-v,Math.min(v,side-Math.sign(side||1)*Math.PI*.5))
          close(p,h,e,n,w)
        }
        game.main.tick(duration*.48)
        g.drawImage(document.querySelector('#board'),w*i,h*j,w-1,h-1)
      }
      game.main.tick(4000)
    }
    stage.closeup=close
    game.disposed=false
    requestAnimationFrame(game.loop)
    return sheet.toDataURL().split(',')[1]
   },{openings})
   writeFileSync(dest+'angle-'+style+'.png',Buffer.from(img,'base64'))
   console.log(style,'done')
 }
})
