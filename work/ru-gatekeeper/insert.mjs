// Rehearse in memory while the two registration files are being edited.
export function insert(){
  return {name:'rehearse-gatekeeper',enforce:'pre',transform(code,id){
    if(process.env.BASELINE||code.includes('ru-gatekeeper'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("r: ['You must be this tall'")
      const end=code.indexOf("q: ",start)
      if(start<0||end<start)throw Error('Missing P × R encore')
      return "import {gatekeeper} from '../ru-gatekeeper'\n"+code.slice(0,start)+'r: gatekeeper,\n    '+code.slice(end)
    }
    if(id.endsWith('/work/props/index.ts')&&!code.includes("pair==='pr'")) {
      return code.replace('const useNear=',"const useNear=pair==='pr'&&spec.encore&&!spec.interlude||")
    }
    if(id.endsWith('/work/props/captures.ts')){
      const marker='export const encores:Record<string,Props>={'
      if(!code.includes(marker))throw Error('Missing prop map')
      return "import {gatekeeperProps} from '../ru-gatekeeper/props'\n"+code.replace(marker,marker+'\n  pr:gatekeeperProps,')
    }
  }}
}
