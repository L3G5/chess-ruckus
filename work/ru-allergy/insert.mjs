// Rehearse in the unmodified game until the shared registration lands.
// After integration each file passes through unchanged.
export function insert(){
  return {name:'rehearse-allergy',enforce:'pre',transform(code,id){
    if(process.env.BASELINE||code.includes('ru-allergy'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("q: ['Allergic to royalty'")
      const end=code.indexOf('}],',start)
      if(start<0||end<start)throw Error('Missing B × Q encore')
      return "import {allergy} from '../ru-allergy'\n"+code.slice(0,start)+'q: allergy'+code.slice(end+2)
    }
    if(id.endsWith('/work/props/captures.ts')){
      const cue=code.indexOf('export const encores:')
      const start=code.indexOf('{',cue)
      if(cue<0||start<0)throw Error('Missing encore registration')
      return "import {allergyProps} from '../ru-allergy/props'\n"+code.slice(0,start+1)+'\n  bq:allergyProps,'+code.slice(start+1)
    }
    if(id.endsWith('/src/art/show.ts')&&!process.env.LOW){
      const jump='return isFlyingLesson(spec)'
      if(!code.includes(jump))throw Error('Missing jump camera')
      return "import {isAllergy} from '../../work/ru-allergy/framing'\n"+code.replace(jump,jump+'||isAllergy(spec)')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'bq'"))return code.replace(keys,keys+",'bq'")
    }
  }}
}
