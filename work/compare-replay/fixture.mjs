// Reproducible missed slap and castle dialogue in a legal eleven-ply game.
export function missedSlap(p){
  return p.evaluate(async()=>{
    const {record}=await import('/src/game/remarks.ts')
    const {castle}=await import('/work/writers-room/repertoire.ts')
    const {shortScripts}=await import('/work/russian-comedy/stories.ts')
    const {Director}=await import('/work/writers-room/index.ts')
    game.begin({...game.options,players:'local',turnBoard:false,style:'court',speed:'normal',frequency:'often'},new Map())
    const m=game.match
    const d=new Director(m.initial,()=>0)
    const moves=[[12,28],[51,35],[28,35],[59,35],[1,18],[35,32],[6,21],[58,37],[5,26],[62,45],[4,6]]
    for(const [from,to] of moves){
      const k=m.turns.length
      const t=m.push(0,m.legal.find(v=>v.from===from&&v.to===to),k===2?1638678810:1797752358)
      const count=shortScripts.castle.filter(s=>!s.language&&!s.cheeky).length
      const n=castle.filter(s=>!s.language&&!s.cheeky).length
      const rolls=k===10?[0,(count+1.4)/(count+n)]:[]
      d.random=()=>rolls.shift()??0
      const scene=d.afterMove(t.before,t.result,k+1,game.options,{encore:t.encore,interlude:t.interlude})
      t.scene=scene
      if(scene)t.remarks=record(scene,k+1,p=>d.actor(p))
    }
    if(m.turns[1].scene.stunt.kind!=='slap')throw Error('No missed slap')
    game.voice.restore(m.turns)
    return [2,10].map(i=>m.turns[i].remarks.map(({name,text})=>[name,text]))
  })
}
