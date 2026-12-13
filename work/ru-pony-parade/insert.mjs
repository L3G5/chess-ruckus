import {readFileSync} from 'node:fs'

// Rehearse in memory before the release imports are registered.
export function insert(){
  const installed=['../encore/index.ts','../props/captures.ts'].every(file=>
    readFileSync(new URL(file,import.meta.url),'utf8').includes('ru-pony-parade'))
  return {name:'rehearse-pony-parade',enforce:'pre',transform(code,id){
    if(installed||process.env.BASELINE||code.includes('ru-pony-parade'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("q: ['Who’s the pony?'")
      const end=code.indexOf('}],',start)
      if(start<0||end<start)throw Error('Missing N × Q encore')
      return "import {ponyParade} from '../ru-pony-parade'\n"+code.slice(0,start)+'q: ponyParade'+code.slice(end+2)
    }
    if(id.endsWith('/work/props/index.ts')){
      return code.replace('const nearEncores=new Set([',"const nearEncores=new Set(['nq',")
        .replace('if(spec.reduced||spec.special',"if(pair==='nq'&&spec.cheeky||spec.reduced||spec.special")
    }
    if(id.endsWith('/work/props/captures.ts')){
      const entry='export const encores:Record<string,Props>={'
      if(!code.includes(entry))throw Error('Missing encore props')
      return "import {ponyParadeProps} from '../ru-pony-parade/props'\n"+code.replace(entry,entry+'\n  nq:ponyParadeProps,')
    }
  }}
}
