import { levels, stereo } from '../ru-finale-foley/mix'
import { programs } from '../ru-stage-foley/rehearsal'
import { cues, db, median, shows } from './rehearsal'
import { courierSheets } from './index'

const f = (x:number) => db(x).toFixed(2)
const full = process.argv.includes('--full')
const seeds = full ? Array.from({length:8},(_,i)=>42+i) : [42,43,44,45]
const pans = full ? [-1,0,1] : [0]

for(const voices of [true,false]){
  const ref = median(programs(42).filter(p=>p.id.includes('/') && !Object.hasOwn(courierSheets,p.id.split('/')[0]))
    .map(p=>levels(stereo(p.mix(voices),0),p.totalMs).rms))
  console.log(voices ? 'Voiced' : 'Mimed','originals incl. club median RMS',f(ref),'dBFS')
  const clocks = full ? [.25,.5,1,1.5,2,'board'] as const : [1,2] as const
  for (const speed of clocks) {
    const all: (ReturnType<typeof levels>&{id:string,seed:number,pan:number})[] = []
    for(const seed of seeds) for(const {id,ms,mix} of shows(seed,speed)){
      const score = mix(voices)
      for(const pan of pans) {
        const result = levels(stereo(score,pan),ms)
        all.push({id,seed,pan,...result})
      }
    }
    if (speed===1) for (const id of Object.keys(courierSheets).flatMap(key=>courierSheets[key as keyof typeof courierSheets].map((_,i)=>key+'/'+i))) {
      const rows = all.filter(h=>h.id===id)
      const peak = rows.map(e=>e.peak)
      console.log(id.padEnd(16), 'peaks',f(Math.min(...peak)),f(Math.max(...peak)), 'median rms',f(median(rows.map(e=>e.rms))))
    }
    const worst = (metric:'peak'|'rms'|'tail',sign=1) => {
      const hit = all.reduce((a,b)=>a[metric]*sign>b[metric]*sign?a:b)
      return f(hit[metric])+' '+hit.id+' '+hit.seed+' pan '+hit.pan
    }
    console.log(speed+'×',all.length,'renders  peak',worst('peak'),'min peak',worst('peak',-1),'tail',worst('tail'),
      'median RMS vs. originals',f(median(all.map(e=>e.rms))/ref/(speed==='board'?1:Math.sqrt(speed))))
  }
}

const issues = new Map<string,number>()
for (const promoted of [false,true]) {
  let clips=0, accents=0, shortest=Infinity
  issues.clear()
  for(let seed=0;seed<(full?256:32);seed++) for(const show of shows(seed,2,promoted)){
    clips++
    let prev = 0
    for(const h of cues(show)){
      const {start,duration} = show.beats[h.i]
      const check = (metric:string,gap:number)=>{
        shortest=Math.min(gap,shortest)
        const code = [show.id,h.i,h.sound,metric].join(' ')
        if(gap<22) issues.set(code,Math.min(issues.get(code)??Infinity,gap))
      }
      check('onset',h.onset-start-3)
      if(h.vocal){
        check('end',start+duration-h.end)
        check('gap',h.onset-prev)
        prev=h.end
        accents++
      }
    }
  }
  console.log(promoted?'Promoted':'Standard',clips,'scores at 2×,',accents,'vocal accents, minimum clearance',shortest.toFixed(2),'ms')
  for(const [key,gap] of issues) console.log(key,gap.toFixed(2)+' ms')
}
