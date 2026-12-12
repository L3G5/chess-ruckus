import { levels, reference, stereo } from '../ru-finale-foley/mix'
import { cues, db, median, shows } from './rehearsal'

const f = (x:number) => db(x).toFixed(2)
const full = process.argv.includes('--full')
const seeds = full ? Array.from({length:8},(_,i)=>42+i) : [42,43,44,45]
const pans = full ? [-1,0,1] : [0]

for(const voices of [true,false]){
  const ref = median(reference(voices))
  console.log(voices ? 'Voiced' : 'Mimed', 'duo median',f(ref),'dBFS')
  for (const speed of full?[.25,.5,.75,1,1.5,2]:[1,2]) {
    const all: (ReturnType<typeof levels>&{id:string,seed:number})[] = []
    for(const seed of seeds) for(const pan of pans) for(const {id,ms,mix} of shows(seed,speed)){
      const score = mix(voices)
      const result = levels(stereo(score,pan),ms)
      if(speed===1 && !pan && seed===42){
        console.log(id.padEnd(16),String(score.hits.length).padStart(2),'hits  peak',f(result.peak),'rms',f(result.rms),'tail',f(result.tail))
      }
      all.push({id,seed,...result})
    }
    const worst = (metric:'peak'|'rms'|'tail') => {
      const hit = all.reduce((a,b)=>a[metric]>b[metric]?a:b)
      return f(hit[metric])+' '+hit.id+' '+hit.seed
    }
    console.log(speed+'×',all.length,'renders  peak',worst('peak'),'tail',worst('tail'),
      'median RMS vs. 1× rate-matched',f(median(all.map(e=>e.rms))/ref/Math.sqrt(speed)))
  }
}

const issues = new Map<string,number>()
let clips=0, accents=0, shortest=Infinity
for(let seed=0;seed<256;seed++) for(const show of shows(seed,2)){
  clips++
  let prev = 0
  for(const h of cues(show)){
    const {start,duration} = show.beats[h.i]
    const check = (metric:string,gap:number)=>{
      shortest=Math.min(gap,shortest)
      const code = [show.id,h.mark,h.sound,metric].join(' ')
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
console.log(clips,'scores at 2×,',accents,'vocal accents, minimum clearance',shortest.toFixed(2),'ms')
for(const [key,gap] of issues) console.log(key,gap.toFixed(2)+' ms')
