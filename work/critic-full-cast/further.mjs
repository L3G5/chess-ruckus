import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
process.chdir('work/critic-full-cast')
process.env.TMPDIR=resolve('.cache')
const parse=(name)=>readFileSync('.cache/'+name+'.jsonl','utf8').trim().split('\n').map(JSON.parse)
const late=parse('late').flatMap(row=>row.shots)
const all=parse('runs')
const ffmpeg=(files,graph,out)=>execFileSync('ffmpeg',['-loglevel','error','-y','-filter_complex_threads','1',...files.flatMap(file=>['-threads','1','-i',file]),'-filter_complex',graph,'-frames:v','1','screens/'+out+'.png'])
if(!process.argv[2]){
  for(const [id,names] of Object.entries({p:'pxn pxb pxp pxq',n:'nxp nxb nxn bxp',b:'bxn bxb bxq bxr',r:'rxp rxn rxb rxq rxr',q:'qxb qxp qxr qxq',k:'kxp kxr kxb kxn'})){
    const files=names.split(' ').map(clip=>'../critic-matchups/screens/d-court-'+clip+'.png')
    ffmpeg(files,'vstack=inputs='+files.length+',scale=808:-2',id)
  }
}
const plots=['spanish-705','spanish-779','pin-759','central-760','queens-688','queens-776','loose-rr-740','loose-rn-765'].map(s=>late.find(f=>f.file==='m-modern-'+s+'.png'))
ffmpeg(plots.map(f=>'screens/'+f.file),plots.map((f,i)=>'['+i+']crop=260:268:66:240[f'+i+']').join(';')+';'+plots.map((f,i)=>'[f'+i+']').join('')+'xstack=inputs=8:layout=0_0|260_0|520_0|780_0|0_268|260_268|520_268|780_268','ends')
const {count,plies,records,byPair}=JSON.parse(readFileSync('.cache/games.json','utf8'))
const out=[['games','half moves','captures','first'].join('\t'),[count,plies,records.length,records.filter(x=>x.story==='first').length].join('\t'),'',['adjacent','all','same square','both first'].join('\t')]
for(const pair of ['bn pb','pp np','nn pn','bb pb','nb pn','pp bp','qq rq']){
 const pairs=records.flatMap((x,i)=>{
  const p=records[i-1]
  return p&&p.id===x.id&&p.ply+1===x.ply&&p.pair+' '+x.pair===pair?[[p,x]]:[]})
 const same=pairs.filter(([p,x])=>x.san.match(/[a-h][1-8]/)[0]===p.san.match(/[a-h][1-8]/)[0])
 const both=same.filter(([p,x])=>x.story==='first'&&p.story==='first')
 out.push([pair,pairs.length,same.length,both.length].join('\t'))
}
out.push('', ['pair','all','first','first in opening 20 plies'].join('\t'))
for(const [pair,o] of Object.entries(byPair).sort((a,b)=>b[1].first-a[1].first))out.push([pair,o.total,o.first,o.earlyFirst].join('\t'))
writeFileSync('.cache/counts.tsv',out.join('\n')+'\n')
console.log(all.length,all.flatMap(r=>r.shots).length,late.length)
