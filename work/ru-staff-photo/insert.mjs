// Leave the shared files untouched while developing in isolation.
export function insert(){
  return {name:'rehearse-staff-photo',enforce:'pre',transform(code,id){
    if(process.env.BASELINE||code.includes('ru-staff-photo'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("q: ['Staff photo'")
      const end=code.indexOf('}],',start)
      if(start<0||end<start)throw Error('Missing P × Q encore')
      return "import {staffPhoto} from '../ru-staff-photo'\n"+code.slice(0,start)+'q: staffPhoto'+code.slice(end+2)
    }
    if(id.endsWith('/work/props/index.ts')&&!/const useNear=[^;]*?pair==='pq'[^;]*?spec.encore/.test(code)){
      return code.replace('const useNear=',"const useNear=pair==='pq'&&spec.encore&&!spec.interlude||")
    }
    if(id.endsWith('/work/props/captures.ts')){
      if(!code.includes('pq:{lead:camera}'))throw Error('Missing camera')
      return "import {staffPhotoProps} from '../ru-staff-photo/props'\n"+code.replace('pq:{lead:camera}','pq:staffPhotoProps')
    }
  }}
}
