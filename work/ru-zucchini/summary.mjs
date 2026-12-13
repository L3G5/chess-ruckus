import {load,save} from './harness.mjs'
const comparisons=[]
for(const pair of ['live:desktop','live:phone','wide:desktop','fast:desktop','lib:library-desktop','lib:library-phone']){
  const [name,size]=pair.split(':')
  const a=name+'-before-'+size,b=name+'-current-'+size
  const x=load('physical-'+a).result,y=load('physical-'+b).result
  const {result:{all,full},alerts,rows}=load('compare-'+a+'-'+b)
  comparisons.push({mode:pair,n:x.n,changes:alerts.length,flags:x.blocked+' to '+y.blocked,
    episodes:x.events+' to '+y.events,first:y.first,second:y.second,face:all.face,hands:all.hand,prop:all.prop,
    before:all.beforeSevere,after:all.afterSevere,frames:all.n,full:full.prop,
    hidden:all.afterHidden,crop:all.afterCrop,cat:rows.filter(v=>v.prop.after.caption>0).length})
}
save('summary',comparisons)
console.table(comparisons)
