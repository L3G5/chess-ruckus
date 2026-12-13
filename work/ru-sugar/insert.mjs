// Link the act, the prop and the near hand in memory for local rehearsals.
export function insert(){
 return {name:'rehearse-sugar',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-sugar'))return
  if(id.endsWith('/work/encore/index.ts')){
   const start=code.indexOf("n: ['One sugar lump'")
   const end=code.indexOf("b: ['Wind-up sermon'",start)
   if(start<0||end<start)throw Error('Missing P × N encore')
   return "import {sugar} from '../ru-sugar'\n"+code.slice(0,start)+'n: sugar,\n    '+code.slice(end)
  }
  if(id.endsWith('/work/props/index.ts')&&!code.includes("pair==='pn'&&spec.encore")&&
    !/pair==='pn'[^\n]+&&spec\.encore/.test(code)){
   return code.replace('const useNear=',"const useNear=pair==='pn'&&spec.encore&&!spec.interlude||")
  }
  if(id.endsWith('/work/props/captures.ts')){
   if(!code.includes('pn:{lead:sugar}'))throw Error('Missing cube')
   return "import {sugarProps} from '../ru-sugar/props'\n"+code.replace('pn:{lead:sugar}','pn:sugarProps')
  }
 }}
}
