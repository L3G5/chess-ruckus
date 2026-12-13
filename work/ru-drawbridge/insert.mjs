import {readFileSync} from 'node:fs'

// Rehearse the encore in memory before the release imports are registered.
export function insert() {
  const installed=['../encore/index.ts','../props/captures.ts'].every(file=>
    readFileSync(new URL(file,import.meta.url),'utf8').includes('ru-drawbridge'))
  return {name:'rehearse-drawbridge',enforce:'pre',transform(code,id){
    if(installed||process.env.BASELINE||code.includes('ru-drawbridge'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("r: ['Drawbridge limbo'")
      const end=code.indexOf("q: ['Who’s the pony?'",start)
      if(start<0||end<start)throw Error('Missing N × R encore')
      return "import {drawbridge} from '../ru-drawbridge'\n"+code.slice(0,start)+'r: drawbridge,\n    '+code.slice(end)
    }
    if(id.endsWith('/work/props/index.ts')){
      return code.replace("const useNear=","const useNear=pair==='nr'&&spec.encore&&!spec.interlude||")
    }
    if(id.endsWith('/work/props/captures.ts')){
      const list='export const encores:Record<string,Props>={'
      if(!code.includes(list))throw Error('Missing encore prop map')
      return "import {drawbridgeProps} from '../ru-drawbridge/props'\n"+code.replace(list,list+'\n  nr:drawbridgeProps,')
    }
  }}
}
