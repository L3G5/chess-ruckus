/** Capture 1:1 crops of the real board in play. Override only the random draw. */
import { start, go } from '../critic-library/start.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const screens = 'work/movement-variety/screens/'
mkdirSync(screens,{recursive:true})
const opening = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const opened = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1'
const samples = {
  n: [opening, 'Nf3'], p:[opening, 'e4'], b:[opened,'Bc4'],
  q:[opened,'Qh5'], k:[opened,'Ke2'],
  r:['rnbqkbnr/pppppppp/8/8/7P/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1','Rh3']
}
const [roles='npbrqk', style='court', seed='43'] = process.argv.slice(2)
await start(async page=>{
  for(const role of roles) {
    const [fen, san] = samples[role]
    await go(page,{style,speed:'normal',frequency:'off',antics:true},[fen])
    const img = await page.evaluate(async ({san,seed}) => {
      const {moveName, variantCount} = await import('/work/choreography/index.ts')
      const move = game.match.legal.find(m=>rules.play(game.match.home,m).san.startsWith(san))
      const turn = game.match.push(0,move,seed)
      const show = game.main, stage=show.stage
      const {role} = turn.result.piece
      const canvas = document.getElementById('board')
      const ticks=[.23,.36,.48,.61,.73]
      const to=stage.where(move.to), from=stage.where(move.from), high=stage.where(move.to,role==='n'?2.6:1.5)
      const w=Math.max(204,Math.ceil(Math.abs(from.x - to.x) + 146))
      const h=Math.max(161,Math.ceil(from.y - high.y + 66)), top=22
      const x=Math.round((from.x + to.x - w)/2)
      const y=Math.round(from.y + 42 - h)
      const sheet=document.createElement('canvas')
      sheet.width=ticks.length*w
      sheet.height=variantCount(role)*(h+top)
      const ctx=sheet.getContext('2d')
      ctx.fillStyle='#271c15'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.font='14px sans-serif'
      ctx.fillStyle='#f7d38e'
      stage.markers.paint({last:move})
      for(let variant=0;variant<variantCount(role);variant++){
        const duration=show.move({...turn,routine:variant},null,0)
        if (show.motion.spec.variant !== variant) throw new Error('Wrong routine on the board')
        for(const [i,t] of ticks.entries()){
          show.tick(duration*t)
          const base=variant*(h+top)
          ctx.fillText(role+variant+' '+moveName(show.motion.spec)+' '+t,i*w+4,base+16)
          ctx.drawImage(canvas,x,y,w-1,h-1,w*i,base+top,w-1,h-1)
        }
      }
      show.tick(4000)
      return sheet.toDataURL().split(',')[1]
    }, {san,seed:Number(seed)})
    const name = screens + style + '-' + role + '-' + seed + '.png'
    writeFileSync(name,Buffer.from(img,'base64'))
    console.log('Saved',name)
  }
})
