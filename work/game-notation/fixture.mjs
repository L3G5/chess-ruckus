// Same-device turns with no speech, so a search can only use the score.
export const twoBoards='A:e2e4 B:e2e4 A:d7d5 A:e4d5 B:P@e5'

export async function silentRecord(p,score=twoBoards,frequency='off'){
  return p.evaluate(async({score,frequency})=>{
    const {parseSquare,legalMoves}=await import('/work/chess/index.ts')
    const boards=score.includes(':')
    const g=window.game
    g.begin({...g.options,variant:boards?'bughouse':'standard',players:'local',lineup:'four',
      turnBoard:false,style:'medieval',frequency},new Map())
    for(const token of score.split(' ')){
      const board=token.startsWith('B:')?1:0
      const text=token.slice(boards?2:0)
      const drop=text[1]==='@'?text[0].toLowerCase():undefined
      const from=drop?null:parseSquare(text.slice(0,2))
      const to=parseSquare(text.slice(2,4))
      const move=legalMoves(g.match.positions[board]).find(m=>m.from===from&&m.to===to&&m.drop===drop&&m.promotion===text[4])
      if(!move)throw Error('Illegal fixture move '+token)
      g.match.push(board,move,111+g.match.turns.length)
    }
    g.apply(g.options,g.photos,true)
    return g.match.turns.map(t=>t.result.san)
  },{score,frequency})
}

export async function findMove(p,text){
  await p.evaluate(()=>game.menu.rehearse(undefined,{id:'pxn',style:'modern',seed:42}))
  await p.keyboard.press('/')
  await p.locator('#query').fill(text)
  return p.locator('#reel-list [data-quote]')
}
