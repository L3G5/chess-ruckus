// Ordinary Classic positions reached through legal captures, without an editor.
export const promotions=[
  {moves:'b2b4 a7a5 b4a5 h7h6 a5a6 h6h5 a6b7 h5h4',from:'b7',to:'a8',height:0,role:'n',notation:'bxa8=N'},
  {moves:'h2h3 b7b5 a2a4 b5a4 h3h4 a4a3 h4h5 a3b2 h5h6',from:'b2',to:'c1',height:.6,role:'b',notation:'bxc1=B'},
]

export async function beforePromotion(page,moves){
  await page.evaluate(async moves=>{
    const {legalMoves,parseSquare}=await import('/work/chess/index.ts')
    const g=window.game
    const photos=new Map()
    g.begin({...g.options,players:'local',turnBoard:false,variant:'standard'},photos)
    for(const pair of moves.split(' ')){
      const from=parseSquare(pair.slice(0,2)),to=parseSquare(pair.slice(2))
      const move=legalMoves(g.match.home).find(m=>m.from===from&&m.to===to)
      if(!move)throw Error('Invalid setup at '+pair)
      g.match.push(0,move,555+g.match.turns.length)
    }
    g.apply(g.options,photos,true)
  },moves)
  await page.waitForFunction(()=>!game.paused&&!game.main.busy&&!game.main.dirty)
}

export function locationOnBoard(page,square,height=0){
  return page.evaluate(({square:[file,rank],height})=>
    stage.where('abcdefgh'.indexOf(file)+8*(Number(rank)-1),height),{square,height})
}
