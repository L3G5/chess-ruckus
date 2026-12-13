// Rehearse in Vite before wiring the four production maps.
// Once a hook is installed each transform leaves that file alone.
export function insert(){
  return {name:'rehearse-parking',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/src/art/show.ts')&&!code.includes('parkingShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture framing')
      if(!process.env.NO_MARK){
        const test=code.includes('const centre=')?'const centre=':'const mark='
        code=code.replace(test,test+'isParking(spec)||')
      }
      return "import {parkingShot,isParking} from '../../work/ru-parking/framing'\n"+
        code.replace(lens,"else if(isParking(spec))this.lens(...parkingShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-parking')){
      const start=code.indexOf("n: ['Parallel parking'")
      const end=code.indexOf('\n    b:',start)
      if(start<0||end<start)throw Error('Missing R × N encore')
      return "import {parking} from '../ru-parking'\n"+code.slice(0,start)+'n:parking,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-parking')){
      const table='export const encores:Record<string,Props>={'
      if(!code.includes(table))throw Error('Missing encore builders')
      return "import {parkingProps} from '../ru-parking/props'\n"+code.replace(table,table+'\n  rn:parkingProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'rn'"))return code.replace(keys,keys+",'rn'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'rxn-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'rxn-encore':.467,")
    }
  }}
}
