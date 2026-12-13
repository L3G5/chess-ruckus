// Local rehearsal of each hook until the permanent registry entries land.
export function insert(){
 return {name:'perfume-rehearsal',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-perfume'))return
  if(id.endsWith('/work/encore/index.ts')){
   const a=code.indexOf("n: ['Eau de stable'")
   const b=code.indexOf("b: ['Cut!'",a)
   if(a<0||b<a)throw Error('Missing encore')
   return "import {perfume} from '../ru-perfume'\n"+code.slice(0,a)+'n: perfume,\n    '+code.slice(b)
  }
  if(id.endsWith('/work/props/captures.ts')){
   const a=code.indexOf('function perfume(root:')
   const b=code.indexOf('function slate(',a)
   if(!code.includes('qn:{lead:perfume}')||a<0||b<a)throw Error('Missing encore props')
   return "import {perfumeProps} from '../ru-perfume/props'\n"+code.slice(0,a).replace('qn:{lead:perfume}','qn:perfumeProps')+code.slice(b)
  }
  if(id.endsWith('/work/props/index.ts')&&!/const useNear=[\s\S]*?'qn'[\s\S]*?const near=useNear/.test(code)){
   if(!code.includes('const useNear='))throw Error('Missing near hand')
   return code.replace('const useNear=',"const useNear=pair==='qn'&&spec.encore&&!spec.interlude||")
  }
 }}
}
