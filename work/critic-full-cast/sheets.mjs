import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const folder=resolve('work/critic-full-cast')
process.env.TMPDIR=folder+'/.cache'
process.chdir(folder)
const sets=[['sicilian','bird','spanish','spanish-reply'],['pin','italian','central','queens'],['rr','rn','rb','br'],['rq','qb','kp','kr']]
const frames=readFileSync('.cache/runs.jsonl','utf8').trim().split('\n').map(JSON.parse)
const nearest=(a,b,n)=>Math.min(...a.flatMap(x=>b.map(y=>Math.hypot(...x.slice(...n).map((v,i)=>v-y[n[0]+i]))))).toFixed(2)
const table=['set\tmove\tclock\tbeat\tduration\thand gaps px\thand gaps squares\thead to nearest attacking hand px\thead to nearest attacking hand squares\twords']
for(const clip of frames)for(const {lead,victim,clock,lens,caption} of clip.shots){
 const dims=[[0,2],[2,5]]
 if(!victim)continue
 table.push([clip.name,clip.before.move,clock,lens.t.toFixed(5),clip.before.duration,
   ...dims.map(n=>nearest(lead.hands,victim.hands,n)),...dims.map(n=>nearest(lead.hands,[victim.head],n)),caption.replace(/\s+/g,' ')].join('\t'))
}
writeFileSync('.cache/gaps.tsv',table.join('\n'))
const ffmpeg=(files,graph,out)=>execFileSync('ffmpeg',['-loglevel','error','-y','-filter_complex_threads','1',...files.flatMap(file=>['-threads','1','-i','screens/'+file]),'-filter_complex',graph,'-frames:v','1','screens/'+out+'.png'])
for(const prefix of ['m-court','m-modern','d-medieval']){
 if(process.argv[2]&&!prefix.match(process.argv[2]))continue
 for(const [i,keys] of sets.entries()){
   const plots=[]
   for(const key of keys){
     const clip=frames.find(r=>r.name.startsWith(prefix)&&(key.length===2?r.before.pair===key:r.before.key===key))
     if(!clip)continue
     const file=clip.name+'-row'
     const {shots}=clip
     const inputs=shots.map((f,j)=>{
       const [left,top,bw,bh]=f.board
       const w=prefix.startsWith('m')?204:400,h=prefix.startsWith('m')?172:336
       const a=f.lead.head,b=(f.victim??f.lead).head
       const x=Math.max(0,Math.round(left+(a[0]+b[0])/2-w/2)),y=Math.max(0,Math.round(top+(a[1]+b[1])/2-h/2+h*.1))
       return '['+j+']crop='+w+':'+h+':'+x+':'+y+'[v'+j+']'
     })
     const graph=inputs.join(';')+';'+shots.map((_,j)=>'[v'+j+']').join('')+'hstack=inputs=5'
     ffmpeg(shots.map(f=>f.file),graph,file)
     plots.push(file+'.png')
   }
   if(plots.length>1)ffmpeg(plots,'vstack=inputs='+plots.length+(prefix.startsWith('d')?',scale=1160:-2':''),prefix+'-sheet-'+i)
 }
}
