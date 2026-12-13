export function insert(){
 return {name:'rehearse-clockwork',enforce:'pre',transform(code,id){
  if(process.env.BASELINE||code.includes('ru-clockwork'))return
  if(id.endsWith('/work/encore/index.ts')){
   const start=code.indexOf("b: ['Wind-up sermon'")
   const end=code.indexOf("r: ",start)
   if(start<0||end<start)throw Error('Missing P × B encore')
   return "import {clockwork} from '../ru-clockwork'\n"+code.slice(0,start)+'b: clockwork,\n    '+code.slice(end)
  }
  if(id.endsWith('/work/props/index.ts')&&!/pair==='pb'.*?&&spec\.encore/.test(code)){
   return code.replace('const useNear=',"const useNear=pair==='pb'&&spec.encore&&!spec.interlude||")
  }
  if(id.endsWith('/work/props/captures.ts')){
   if(!code.includes('pb:{lead:clockwork}'))throw Error('Missing old key')
   return "import {clockworkProps} from '../ru-clockwork/props'\n"+code.replace('pb:{lead:clockwork}','pb:clockworkProps')
  }
 }}
}
