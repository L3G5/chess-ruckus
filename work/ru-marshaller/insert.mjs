import {readFileSync} from 'node:fs'

// Once both links are installed, use the release sources unmodified.
export function insert(){
 const installed=['../encore/index.ts','../props/captures.ts'].every(file=>
   readFileSync(new URL(file,import.meta.url),'utf8').includes('ru-marshaller'))
 return {name:'rehearse-marshaller',enforce:'pre',transform(code,id){
  if(installed||process.env.BASELINE||code.includes('ru-marshaller'))return
  if(id.endsWith('/work/encore/index.ts')){
   const start=code.indexOf("p: ['Ground crew'")
   const end=code.indexOf("n: ['Flying lesson'",start)
   if(start<0||end<start)throw Error('Missing N × P encore')
   return "import {marshaller} from '../ru-marshaller'\n"+code.slice(0,start)+'p: marshaller,\n    '+code.slice(end)
  }
  if(id.endsWith('/work/props/index.ts')&&!code.includes("pair==='np'&&spec.encore")){
   return code.replace('const useNear=',"const useNear=pair==='np'&&spec.encore&&!spec.interlude||")
  }
  if(id.endsWith('/work/props/captures.ts')){
   if(!code.includes('np:{partner:batons}'))throw Error('Missing signal wands')
   return "import {marshallerProps} from '../ru-marshaller/props'\n"+code.replace('np:{partner:batons}','np:marshallerProps')
  }
 }}
}
