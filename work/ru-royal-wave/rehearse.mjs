// Try the wiring on loopback, leaving the source tree unchanged.
export const preview={
 name:'royal-wave',enforce:'pre',transform(source,id){
  if(!process.env.PREVIEW||source.includes('ru-royal-wave'))return
  if(id.endsWith('/work/choreography/captures.ts')){
   const start=source.indexOf("    q: ['The understudy'")
   const end=source.indexOf('\n    }],',start)
   if(start<0||end<0)throw Error('Review capture hooks')
   return "import {royalWave} from '../ru-royal-wave'\n"+source.slice(0,start)+'    q: royalWave,'+source.slice(end+8)
  }
  if(id.endsWith('/work/props/props.test.ts')&&!/const original:[^}]+pq:/.test(source))
   return source.replace('const original:Record<string,number>={','$&pq:.49,')
  if(id.endsWith('/work/props/index.ts')){
   return "import {royalWaveProps} from '../ru-royal-wave/props'\n"+
    source.replace('const captures:Record<string,Props>={','$&\n  pq:royalWaveProps,')
     .replace('const nearProps=new Set([',"$&'pq',")
  }
 }
}
