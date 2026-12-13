// The only setup unavailable through the buttons is playing a fixed
// game with a known running joke in all three engines.
export async function stage(p,mode='jumps'){
  return p.evaluate(async mode=>{
    const {jumps,tandem}=await import('/work/move-trail/fixture.ts')
    const {match,options}=mode==='tandem'?tandem():jumps(mode==='early')
    const {game}=window
    game.begin(options)
    game.match=match
    game.apply(options,new Map(),true)
    game.voice.restore(match.turns)
    return match.turns.map(t=>t.result.san)
  },mode)
}
