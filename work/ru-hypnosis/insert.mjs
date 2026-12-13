// Rehearse the encore before the shared maps are wired. After integration
// the same harness sees the game's normal imports, with no replacements.
export function insert(){
  return {name:'rehearse-hypnosis',enforce:'pre',transform(code,id){
    if(process.env.BASELINE||code.includes('ru-hypnosis'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("n: ['Count backwards'")
      const end=code.indexOf('}],',start)
      if(start<0||end<start)throw Error('Missing B × N encore')
      return "import {hypnosis} from '../ru-hypnosis'\n"+code.slice(0,start)+'n: hypnosis'+code.slice(end+2)
    }
    if(id.endsWith('/work/props/captures.ts')){
      const start=code.indexOf('function watch(root')
      const end=code.indexOf('function exhaust(root',start)
      if(start<0||end<start||!code.includes('bn:{lead:watch}'))throw Error('Missing watch')
      return "import {hypnosisProps} from '../ru-hypnosis/props'\n"+
        code.slice(0,start).replace('bn:{lead:watch}','bn:hypnosisProps')+code.slice(end)
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'bn'"))return code.replace(keys,keys+",'bn'")
    }
  }}
}
