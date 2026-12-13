// Rehearse the three imports under Vite without touching another file.
export function insert(){
 return {name:'riverbank-rehearsal',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-riverbank'))return
  if(id.endsWith('/work/encore/index.ts')){
   const a=code.indexOf("p: ['Fishing for compliments'")
   const b=code.indexOf("n: ['Count backwards'",a)
   if(a<0||b<a)throw Error('Missing encore')
   return "import {riverbank} from '../ru-riverbank'\n"+code.slice(0,a)+'p: riverbank,\n    '+code.slice(b)
  }
  if(id.endsWith('/work/props/captures.ts')){
   const block='export const encores:Record<string,Props>={'
   if(!code.includes(block))throw Error('Missing encore props')
   return "import {riverbankProps} from '../ru-riverbank/props'\n"+code.replace(block,block+'\n  bp:riverbankProps,')
  }
  if(id.endsWith('/work/props/index.ts')&&!code.includes("pair==='bp'&&spec.encore")){
   if(!code.includes('const useNear='))throw Error('Missing near hand')
   return code.replace('const useNear=',"const useNear=pair==='bp'&&spec.encore&&!spec.interlude?true:")
  }
 }}
}
