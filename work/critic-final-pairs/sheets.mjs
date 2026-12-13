import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const base=fileURLToPath(new URL('.',import.meta.url))
process.chdir(base)
process.env.TMPDIR=base+'.cache'
const ffmpeg=(files,graph,out)=>execFileSync('ffmpeg',['-loglevel','error','-y','-filter_complex_threads','1',...files.flatMap(file=>['-threads','1','-i','screens/'+file]),'-filter_complex',graph,'-frames:v','1','-threads','1','screens/'+out+'.png'])
const nearest=(a,b,n)=>+Math.min(...a.flatMap(x=>b.map(y=>Math.hypot(...x.slice(...n).map((v,i)=>v-y[n[0]+i]))))).toFixed(2)
const columns=['name','move','actors','t','clock','victim scale','aim1','aim2','heads px','hands px','hands sq','roots sq','height1 px','height2 px','body1 lost','body2 lost','glove1 lost','glove2 lost','glove1 to prop or partner','glove2 to prop or partner','prop lost','crop','caption','negative space','villains','text']
const table=[columns.join('\t')]
for(const file of readdirSync('.cache').filter(x=>x.endsWith('.jsonl'))){
 const prefix=file.slice(0,-6)
 const frames=readFileSync('.cache/'+file,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)
 const sheets=[]
 for(const clip of frames){
   const {shots,before}=clip
   for(const f of shots){
     const {lead,victim,clock,t,metrics:m,caption,victimScale}=f
     const loss=i=>m.alone[i]?+(m.lost[i]/m.alone[i]).toFixed(3):'-'
     const partner=i=>m.own[i]?+(1-m.alone[i]/m.own[i]).toFixed(3):'-'
     const px=[0,2],sq=[2,5]
     table.push([clip.name,before.move,before.actors,t,+clock.toFixed(3),+victimScale.toFixed(3),
       ...m.marks.map(a=>a.aim),nearest([lead.head],[victim.head],px),
       nearest(lead.hands,victim.hands,px),nearest(lead.hands,victim.hands,sq),
       nearest([lead.base],[victim.base],sq),m.dims[0][1],m.dims[1][1],
       loss(0),loss(4),loss(3),loss(7),partner(3),partner(7),loss(8),Math.max(...m.crop),Math.max(...m.caption),
       m.between,JSON.stringify(m.block),caption.replace(/\s+/g,' ')].join('\t'))
   }
   if(process.argv[2]&&!prefix.match(process.argv[2]))continue
   const crops=shots.map((f,k)=>{
     const [left,top,bw,bh]=f.board
     const w=prefix.includes('wide')?178:220,h=prefix.includes('wide')?145:194
     const a=f.lead.head,b=f.victim.head
     const x=Math.min(390-w,Math.max(0,Math.round(left+(a[0]+b[0])/2-w/2)))
     const y=Math.max(0,Math.round(top+(a[1]+b[1])/2-h/2+h*.094))
     return '['+k+']crop='+w+':'+h+':'+x+':'+y+'[v'+k+']'
   })
   const graph=crops.join(';')+';'+shots.map((_,i)=>'[v'+i+']').join('')+'hstack=inputs='+shots.length
   const row=clip.name+'-row'
   ffmpeg(shots.map(f=>f.file),graph,row)
   sheets.push(row+'.png')
 }
 const n=prefix.includes('wide')?10:4
 for(let j=0;j<sheets.length;j+=n){
   const parts=sheets.slice(j,j+n)
   if(parts.length>1)ffmpeg(parts,'vstack=inputs='+parts.length,prefix+'-sheet-'+j/n)
 }
}
writeFileSync('.cache/metrics.tsv',table.join('\n')+'\n')
