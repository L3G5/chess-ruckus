// Exercise the installed hooks when present. Rehearse changes to the
// catalogue and live shot in memory before the shared files are updated.
export function insert(){
  return {name:'rehearse-lifting',enforce:'pre',transform(code,id){
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-lifting')){
      const start=code.indexOf("r: ['Heavy lifting'")
      const end=code.indexOf('\n    q:',start)
      if(start<0||end<start)throw Error('Missing Q × R encore')
      return "import {lifting} from '../ru-lifting'\n"+code.slice(0,start)+'r:lifting,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-lifting')){
      return "import {liftingProps} from '../ru-lifting/props'\n"+code.replace('export const encores:Record<string,Props>={','export const encores:Record<string,Props>={\n  qr:liftingProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('Missing camera side')
      if(!keys.includes("'qr'"))return code.replace(keys,keys+",'qr'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'qxr-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'qxr-encore':.5,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('liftingShot')){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture shot')
      code=code.replace('const centre=','const centre=isLifting(spec)||')
        .replace('isCarpet(spec)))return lessonRoom','isCarpet(spec)||isLifting(spec)))return lessonRoom')
      return "import {liftingShot,isLifting} from '../../work/ru-lifting/framing'\n"+
        code.replace(lens,"else if(isLifting(spec))this.lens(...liftingShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
