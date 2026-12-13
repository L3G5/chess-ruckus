// Bring the two links into a private Vite rehearsal while the cast is under construction.
export function insert(){
 return {name:'source-rehearsal',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-source'))return
  if(id.endsWith('/work/choreography/captures.ts')){
   const a=code.indexOf("p: ['Anonymous source'")
   const b=code.indexOf('n: hiccups,',a)
   if(a<0||b<a)throw Error('Missing first B × P')
   return "import {source} from '../ru-source'\n"+code.slice(0,a)+'p: source,\n    '+code.slice(b)
  }
  if(id.endsWith('/work/props/index.ts')){
   if(!code.includes('bp:{lead:microphone}'))throw Error('Missing first B × P microphone')
   return "import {sourceProps} from '../ru-source/props'\n"+code
     .replace('bp:{lead:microphone}','bp:sourceProps')
     .replace("pair==='bp'&&spec.encore&&!spec.interlude","pair==='bp'&&!spec.interlude")
  }
 }}
}
