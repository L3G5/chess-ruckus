import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
import {image,styles} from './harness.mjs'
const b=await browser()
try{
 const tab=await b.newPage()
 for(const style of styles){
   const names=[...'pnbrqk'].flatMap(a=>['theatre','live-slow'].map(view=>view+'-'+style+'-'+a))
   const files=names.map(name=>'data:image/jpeg;base64,'+readFileSync('work/critic-cinema/screens/'+name+'.jpg','base64'))
   const base64=await tab.evaluate(async files=>{
     const dst=document.createElement('canvas')
     const w=202,h=146
     dst.width=w*10;dst.height=6*(h+17)
     const ctx=dst.getContext('2d')
     ctx.fillStyle='#28180c';ctx.fillRect(0,0,dst.width,dst.height)
     ctx.fillStyle='#f5d19b';ctx.font='13px sans-serif'
     for(const [i,source] of files.entries()){
       const img=new Image()
       img.src=source;await img.decode()
       const ww=img.width/5,hh=img.height/5,cropW=(i%2?203:190),cropH=cropW*h/w
       const col=i%2?2:1
       for(let j=0;j<5;j++){
         const x=(j*2+i%2)*w,y=Math.floor(i/2)*(h+17)
         ctx.drawImage(img,(col+.5)*ww-cropW/2,hh*j+(hh-18-cropH)/2,cropW,cropH,x,y,w-2,h)
         ctx.fillText('pnbrqk'[Math.floor(i/2)]+'pnbrq'[j]+(i%2?' live  .476':' theatre poster'),x+4,y+h+13)
       }
     }
     return dst.toDataURL('image/jpeg',.89)
   },files)
   image('album-'+style,base64)
 }
}finally{await b.close()}
