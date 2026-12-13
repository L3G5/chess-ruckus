// Inspect performed scripts without modifying game data. Invoke from repo root
// node --import tsx work/critic-dialogue/read.mjs '^(sketch|serial)' [ru|en|short|sides]
import { sketches, liveBits, titles, sketchSequence, liveSequence } from '../russian-comedy/stories.ts'
import { specials } from '../ru-variants/index.ts'
import { trios } from '../ru-trios/index.ts'
import { finales } from '../ru-finales/index.ts'
import { serials } from '../ru-serials/index.ts'
import { street } from '../ru-street/index.ts'
import { chorusBits } from '../ru-chorus/index.ts'
import { interludes } from '../ru-captures/index.ts'
import { afterDark } from '../ru-after-dark/index.ts'
import { courtParts } from '../ru-personal-court/index.ts'
import { medievalParts } from '../ru-personal-medieval/index.ts'
import { modernParts } from '../ru-personal-modern/index.ts'
import { liveBits as live } from '../ru-live/index.ts'
import { clubBits } from '../ru-club/index.ts'
import { ru, translations } from '../../src/i18n/index.ts'
import { readFileSync } from 'node:fs'
export const groups=[]
const add=(id,cap,cast,lines,sum=Infinity)=>groups.push({id,cap,cast,lines,sum})
for(const [prefix,plays,limit] of [['sketch',sketches,48],['special',specials,42],['trio',trios,43],['finale',finales,46]]){
  for(const {id,lines,cast,pair} of plays)add(prefix+'/'+id,limit,(cast??pair).join(''),lines)
}
for(const {id,role,setup,middle,move,take,taken,check} of serials){
  const lines=Object.entries({setup,middle,move,take,taken,check}).filter(([key,part])=>part).map(([key,[r,e]])=>[0,key,r,e])
  add('serial/'+id,42,role,lines)
}
for(const [prefix,parts] of Object.entries({court:courtParts,medieval:medievalParts,modern:modernParts})){
  for(const [name,lines] of Object.entries(parts))add(prefix+'/'+name,34,'AB',lines.map(([r,e],i)=>[i%2,['first','reply','later'][i],r,e]))
}
function pair(id,cap,cast,[first,r,e,q,a,flag],sum){add(id,cap,cast,[[first,flag??'first',r,e],[1-first,'reply',q,a]],sum)}
for(const [key,rows] of Object.entries(liveBits)){
  const [,,a,b]=titles[key]
  const kind=key in live?'live':key in clubBits?'club':'courier'
  for(const [i,row] of rows.entries())pair(kind+'/'+key+'/'+i,kind==='live'?42:kind==='club'?36:34,a+b,row,kind==='live'?74:Infinity)
}
for(const [cast,act] of Object.entries(interludes)){
  for(const [i,row] of act.lines.entries())pair('capture/'+cast+'/'+i,42,cast,row,72)
  for(const [option,row] of Object.entries(afterDark[cast]))pair(option+'/'+cast,36,cast,row)
}
for(const [theme,acts] of Object.entries(chorusBits))for(const [kind,rows] of Object.entries(acts)){
  for(const [i,row] of rows.entries())pair('chorus/'+theme+'/'+kind+'/'+i,32,'?k',row)
}
for(const [kind,scenes] of Object.entries(street))for(const {id,lines} of scenes){
  for(const [i,row] of lines.entries())pair('street/'+id+'/'+i,32,kind==='slap'?'pp':'pq',row)
}
const n=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/gu,'')
function print({id,cast,lines},mode){
  const p=lines.map(([i,cue,r,e],j)=>{
    const text=mode==='ru'?r:mode==='en'?e:mode==='sides'?e+' '+r:r+' | '+e
    return (mode==='short'?'':cast[i]+i+(mode==='cues'?'('+cue+')':'')+' ')+text
  })
  console.log(id+' '+p.join(' / '))
}
function verify(){
  let count=0
  const keys=new Set(), ids=new Set(), frequencies={}, issues=[]
  for(const [e,r] of Object.entries(translations))keys.add(n(e)),keys.add(n(r))
  for(const {id,cast,lines} of groups){
    const prefix=id.split('/')[0]
    frequencies[prefix]??={scenes:0,lines:0}
    frequencies[prefix].scenes++
    frequencies[prefix].lines+=lines.length
    for(const [speaker,cue,r,e] of lines){
      count++
      if(ru(e)!==r)issues.push([id,r,e,ru(e)])
      if(cast[speaker]==null)issues.push([id,'speaker'])
      keys.add(n(r)),keys.add(n(e))
    }
    if(ids.has(id))issues.push([id,'duplicate ID'])
    ids.add(id)
  }
  console.table(frequencies)
  console.log(groups.length+' episodes, '+count+' beats, '+issues.length+' runtime mismatches',issues.slice(0,12))
  return keys
}
function proposals(){
  const keys=verify()
  const changes=readFileSync(new URL('./lines.tsv',import.meta.url),'utf8').trim().split('\n').filter(s=>s&&!s.startsWith('#'))
  const check=new Map(), reports=[]
  let total=0
  for(const row of changes){
    const [id,k,r,e,...rest]=row.split('\t')
    const s=groups.find(g=>g.id===id)
    if(!s||!s.lines[k]||!e||rest.length)throw Error(row)
    if(check.has(id+'#'+k))throw Error('duplicated '+id+' '+k)
    check.set(id+'#'+k,1)
    const [i,cue,or,oe]=s.lines[k]
    const nr=r==='='?or:r, ne=e==='='?oe:e
    for(const [a,b] of [[or,nr],[oe,ne]]){
      if(a===b)continue
      total++
      if(n(a)!==n(b)&&keys.has(n(b)))reports.push([id,'duplicate',b])
      keys.add(n(b))
      if(b.length>s.cap||b!==b.trim()||/  /.test(b))reports.push([id,'over',b,b.length,s.cap])
    }
    if(/[a-z]/iu.test(nr)||/[а-яё]/iu.test(ne))reports.push([id,'script',nr,ne])
    if(Math.max(nr.length,ne.length)>Math.max(or.length,oe.length)+7)reports.push([id,'increase',Math.max(nr.length,ne.length)-Math.max(or.length,oe.length),nr,ne])
    s.lines=s.lines.map((l,j)=>j===+k?[i,cue,nr,ne]:l)
  }
  for(const s of groups){
    if([2,3].some(k=>s.lines.reduce((sum,l)=>sum+l[k].length,0)>s.sum))reports.push([s.id,'over combined'])
    if(/^(live|club|courier)\//.test(s.id)&&s.lines.reduce((sum,[,,r,e])=>sum+1420+Math.max(10,r.length,e.length)*40,0)>6000)reports.push([s.id,'timing'])
  }
  console.log(total+' individual text edits in '+changes.length+' beats, '+new Set(changes.map(s=>s.split('\t')[0])).size+' scenes')
  console.log(reports)
}
const [arg,mode]=process.argv.slice(2)
if(arg==='--verify'){
  verify()
  if(process.env.REVIEW_EXPECT){
    const manifest=JSON.parse(readFileSync(new URL('./review.json',import.meta.url),'utf8'))
    const {personalTitles}=await import('../ru-personal-titles/index.ts')
    for(const row of manifest){
      const [type,key]=row.id.split('/')
      const line=row.beat==='title'?(type==='live'?titles[key]:type==='serial'?serials.find(s=>s.id===key).title:personalTitles[type][key]):groups.find(s=>s.id===row.id).lines[row.beat].slice(2)
      if(line[0]!==row.after[0]||line[1]!==row.after[1])throw Error('Missing intended edit '+row.id+'#'+row.beat)
    }
    console.log('All '+manifest.length+' expected title and dialogue rows observed.')
  }
}
else if(arg==='--draft')proposals()
else if(arg==='--ids'){
  console.log(groups.filter(s=>new RegExp(mode).test(s.id)).map(s=>s.id).join(' '))
}else if(arg==='--find'){
  const re=new RegExp(mode,'iu')
  const found=groups.filter(g=>g.lines.some(([,,r,e])=>re.test(r)||re.test(e)))
  console.log(found.length+' matches')
  for(const g of found.slice(0,18))print(g,'short')
}else if(arg){
  const re=new RegExp(arg)
  for(const g of groups.filter(s=>re.test(s.id)).slice(0,30))print(g,mode)
}
