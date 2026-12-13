import {load,plan} from './harness.mjs'
const mag=([x,y,z],axis=-.7071)=>Math.hypot(x-axis,z+.7071)
const dist=pt=>Math.min(...[pt.body,pt.base,pt.stem].map(a=>mag(a)))
for(const {meta,at} of load('probe-'+plan)){
  if(!process.argv.slice(2).includes(meta.style+meta.seat+meta.seed))continue
  console.log(meta.style,meta.seat,meta.seed)
  console.log('      first                         nearest              second                                              queen foot')
  for(const {t,first,second,queen} of at){
    const line=x=>x?x.map(z=>z.toFixed(2).padStart(5)).join(','):' '.repeat(17)
    const show=pt=>pt?[line(pt.body),line([pt.base,pt.stem].sort((a,b)=>mag(a)-mag(b))[0]),dist(pt).toFixed(2)].join(' '):' '.repeat(40)
    console.log(t.toFixed(2),show(first),show(second),line(queen?.foot))
  }
}
