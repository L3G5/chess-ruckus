// Exercise the installed hooks when present. Rehearse changes to the
// catalogue and live shot in memory before the shared files are updated.
export function insert(){
  return {name:'rehearse-inflation',enforce:'pre',transform(code,id){
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-inflation')){
      const start=code.indexOf("p: ['I dub thee'")
      const end=code.indexOf('\n    n:',start)
      if(start<0||end<start)throw Error('Missing K × P encore')
      return "import {inflation} from '../ru-inflation'\n"+code.slice(0,start)+'p:inflation,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-inflation')){
      return "import {inflationProps} from '../ru-inflation/props'\n"+code.replace('export const encores:Record<string,Props>={','export const encores:Record<string,Props>={\n  kp:inflationProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('Missing camera side')
      if(!keys.includes("'kp'"))return code.replace(keys,keys+",'kp'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'kxp-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'kxp-encore':.5,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('inflationShot')){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture shot')
      code=code.replace('const centre=','const centre=isInflation(spec)||')
        .replace('isCarpet(spec)))return lessonRoom','isCarpet(spec)||isInflation(spec)))return lessonRoom')
      return "import {inflationShot,isInflation} from '../../work/ru-inflation/framing'\n"+
        code.replace(lens,"else if(isInflation(spec))this.lens(...inflationShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
