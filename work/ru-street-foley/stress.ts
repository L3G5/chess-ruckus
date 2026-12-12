import { scoreStreet } from './index'
import { bounds, marks, shows } from './rehearsal'

for (const ms of [3600,2400,2300,1800,1633]) {
  let min = Infinity, count = 0, calls = 0
  const troubles = new Map<string, number>()
  const record = (id:string, gap:number)=>{
    min = Math.min(min,gap)
    if (gap < 10) troubles.set(id,Math.min(gap,troubles.get(id)??Infinity))
  }
  for(let seed=0;seed<256;seed++) for (const row of [0,1,2]) {
    for (const {id,pair} of shows(seed,ms)) {
      const cast = Math.floor(seed/32)%2===1 && pair[1].role==='q' ? [pair[0],{role:'q',name:pair[0].name}] as const : pair
      const hits = marks(scoreStreet(id,seed,ms,cast,true,row))
      calls++
      let prev = 0
      for(const hit of hits) {
        const {start,end} = bounds(hit)
        const name = [id,hit.mark,hit.sound].join(' ')
        if (!hit.vocal) {
          record(name+' onset',start-3)
          continue
        }
        count++
        record(name+' turn start',start-(hit.mark<.5 ? 3 : .5*ms))
        record(name+' turn end',(hit.mark<.5 ? .5*ms : ms)-end)
        record(name+' overlap',start-prev)
        prev = end
      }
    }
  }
  console.log(ms,'ms',calls,'scores',count,'accents, minimum gap',min.toFixed(2),'ms')
  for(const [id,diff] of troubles) console.log(id,diff.toFixed(2)+' ms')
}
