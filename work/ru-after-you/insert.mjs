// Exercise the real maps before registration. Installed hooks take precedence.
export function insert(){
  return {name:'rehearse-after-you',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/src/art/show.ts')&&!code.includes('afterYouShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('No capture shot')
      if(!process.env.NO_MARK)code=code.replace("const mark=!spec.interlude", "const mark=isAfterYou(spec)?.5:!spec.interlude")
      return "import {afterYouShot,isAfterYou} from '../../work/ru-after-you/framing'\n"+
        code.replace(lens,"else if(isAfterYou(spec))this.lens(...afterYouShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-after-you')){
      const start=code.indexOf("b: ['After you'")
      const end=code.indexOf('\n    r:',start)
      if(start<0||end<start)throw Error('Missing B × B encore')
      return "import {afterYou} from '../ru-after-you'\n"+code.slice(0,start)+'b:afterYou,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-after-you')){
      const table='export const encores:Record<string,Props>={'
      if(!code.includes(table))throw Error('Missing encore builders')
      return "import {afterYouProps} from '../ru-after-you/props'\n"+code.replace(table,table+'\n  bb:afterYouProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'bb'"))return code.replace(keys,keys+",'bb'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'bxb-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'bxb-encore':.719,")
    }
  }}
}
