// Put the act into a local Vite session before the regular encore maps include it.
export function insert(){
 return {name:'rehearse-twirl',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-twirl'))return
  if(id.endsWith('/work/encore/index.ts')){
   const start=code.indexOf("r: ['Wrong way round'")
   const end=code.indexOf("q: ['The royal budget'",start)
   if(start<0||end<start)throw Error('Missing royal encore')
   return "import {twirl} from '../ru-twirl'\n"+code.slice(0,start)+'r: twirl,\n    '+code.slice(end)
  }
  if(id.endsWith('/work/props/captures.ts')){
   const begin='export const encores:Record<string,Props>={'
   if(!code.includes(begin))throw Error('Missing encore prop map')
   return "import {twirlProps} from '../ru-twirl/props'\n"+code.replace(begin,begin+'\n  kr:twirlProps,')
  }
  if(id.endsWith('/work/props/props.test.ts')&&!/const cues:[^}]+kr:/.test(code)){
   return code.replace('const cues:Record<string,number>={','$&kr:.522,')
  }
 }}
}
