import {load,save} from './harness.mjs'
const keys=process.argv.slice(2)
const min=Math.min,max=Math.max
const mean=arr=>arr.reduce((s,x)=>s+x,0)/arr.length
const quant=(arr,p)=>arr.slice().sort((a,b)=>a-b)[Math.floor(p*(arr.length-1))]
const perc=x=>Math.round(1000*x)/10
const ratio=(num,den)=>den?num/den:0
const order=(arr,k)=>arr.slice().sort((a,b)=>b[k]-a[k])
const cutoff=[180,120,12,60,180,120,12,60,140]
const hits=(arr,nums,exclude=x=>false)=>nums.map((i)=>arr.filter(x=>x.alone[i]>=cutoff[i]&&!exclude(x)))
const loss=(arr,nums,name='lost')=>Math.max(0,...hits(arr,nums).map((ex,j)=>Math.max(0,...ex.map(f=>ratio(f[name][nums[j]],f.alone[nums[j]])))))
const pairLoss=(arr,nums)=>Math.max(0,...nums.map(i=>Math.max(0,...arr.map(f=>f.own[i]>=cutoff[i]?1-f.alone[i]/f.own[i]:0))))
function records(data){
  return data.map(({key,seat,style,move,group,seed,yaw,elev,frames:all,duration,dialogue,take,autoZoom,slowCaptures})=>{
    const frames=all.filter(({q})=>q>=.26&&q<=.62)
    const list=(name,num)=>frames.map(f=>f[name][num])
    const maxBlock=frames.map(f=>({...f,l:loss([f],[0,4])})).sort((a,b)=>b.l-a.l)[0]
    const occ=frames.map(f=>loss([f],[0,4]))
    return {style,seat,key,move,seed,take,autoZoom,slowCaptures,group,yaw,elev,dialogue,duration,q:maxBlock.q,by:Object.keys(maxBlock.block).join(','),
      lost:perc(loss(frames,[0,4])),avg:perc(mean(occ)),head:perc(loss(frames,[1,5])),expression:perc(loss(frames,[2,6])),
      hand:perc(loss(frames,[3,7])),prop:perc(loss(frames,[8])),between:perc(max(...frames.map(f=>f.between??0))),
      crowd:perc(loss(frames,[0,4,8])),pair:perc(pairLoss(frames,[0,4])),hiddenProp:perc(pairLoss(frames,[8])),
      margin:min(...all.map(f=>f.margin)),crop:perc(loss(all,[0,4,8],'crop')),caption:perc(loss(all,[0,4,8],'caption')),
      off:perc(loss(all.filter(({q})=>q<.26||q>.62),[0,4])),
      back:frames.filter(f=>f.between>.15).length,
      minHeight:mean(frames.map(f=>min(f.dims[0][1],f.dims[1][1]))),
      minSize:mean(frames.map(f=>min(f.own[1],f.own[5])**.5/f.scale)),
      faceAway:frames.filter(f=>f.marks.some(m=>m.aim<0)).length,
      severe:occ.filter(x=>x>.25).length,frames:frames.length}
  })
}
function summary(a){
  const out={total:a.length,captioned:a.filter(x=>x.dialogue).length}
  for(const [key,threshold] of [['lost',10],['lost',25],['lost',50],['head',25],['head',50],['expression',50],['hand',50],['prop',25],['severe',2],['between',15],['pair',25],['hiddenProp',50],['off',25],['faceAway',2],['crop',1],['caption',1]]){
    out[key+threshold]=a.filter(v=>v[key]>threshold).length
  }
  out.bodyAvg=+mean(a.map(x=>x.avg)).toFixed(2)
  for(const k of ['minHeight','minSize','duration'])out[k]=[.1,.5,.9].map(p=>Math.round(quant(a.map(x=>x[k]),p)))
  return out
}
for(const key of keys){
  const data=load(key)
  const a=records(data)
  const result={all:summary(a)}
  for(const tag of ['style','group','take','autoZoom','slowCaptures'])for(const value of new Set(a.map(v=>v[tag])))result[tag+'-'+value]=summary(a.filter(v=>v[tag]===value))
  console.log(key,result.all)
  console.table(a.length?order(a,'lost').slice(0,14).map(({key,style,seat,seed,q,take,by,yaw,elev,lost,avg,head,expression,prop,hand,severe})=>({key,style,seat,seed,take,q,by,yaw,elev,lost,avg,head,expression,prop,hand,severe})):[])
  if(process.env.DETAIL){
    for(const k of ['prop','pair','hiddenProp','off','between','crop','caption'])console.log(k,order(a,k).slice(0,8).map(v=>[v.style,v.key,v.seat,v[k]]))
  }
  save('stats-'+key,{result,a})
}
