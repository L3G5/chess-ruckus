import {run,styles,save} from './harness.mjs'
const mode=process.argv[2]??'sample'
const groups=process.env.GROUP?.split(',')
const ppu=Number(process.env.PPU??100)
const all=mode==='full'||mode==='base'||mode==='control'
const clocks=process.env.TIMES?.split(',').map(Number)??(all?[.15,.26,.34,.42,.5,.56,.62,.71,.8,.91]:[.423,.506])
const choices=mode==='sample'?['f7','toast','queens','spanish','dense-nb','dense-qq','packed-e3d4']:process.env.SELECT?.split(',')
const variations=mode==='control'?[{autoZoom:false},{slowCaptures:false},{autoZoom:false,slowCaptures:false}]:[{}]
const takes=process.env.TAKES?.split(',')??(mode==='base'?['first','encore']:['story'])
const output=process.env.NAME??mode
await run(async({p,fit,bank})=>{
  await p.evaluate(async()=>{window.masks=await import('/work/critic-sight/masks.js')})
  const selected=bank.filter(i=>(!choices||choices.includes(i.key))&&(!groups||groups.includes(i.group)))
  for(const size of process.env.SIZES?.split(',')??['desktop']){
    await fit(size)
    let records=[]
    for(const style of process.env.STYLES?.split(',')??styles){
      const opts=[]
      for(const rec of selected)for(const seat of ['w','b'])for(const take of takes)for(const changes of variations){
        opts.push({key:rec.key,seat,trial:process.env.TRIAL,take:mode==='sample'&&rec.key==='toast'?'first':take,style,...changes})
      }
      const start=Date.now()
      while(opts.length){
        const batch=opts.splice(0,24)
        const result=await p.evaluate(({batch,clocks,ppu})=>batch.map(opt=>{
          const meta=study.start(opt)
          const frames=clocks.map(q=>{study.at(q);return {q,...masks.measure(ppu)}})
          return {...meta,frames}
        }),{batch,clocks,ppu})
        records.push(...result)
        await p.waitForTimeout(50)
      }
      console.log(output,size,style,records.length,'takes',clocks.length,'frames each',(Date.now()-start)/1000,'s this cast')
      save(output+'-'+size,records)
    }
  }
})
