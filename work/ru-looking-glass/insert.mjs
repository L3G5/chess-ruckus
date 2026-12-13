// Local rehearsal. If a module is already connected, use the game's hook.
export function insert(){
  return {name:'rehearse-looking-glass',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-looking-glass')){
      const start=code.indexOf("q: ['Mirror rehearsal'")
      const end=code.indexOf('\n  },',start)
      if(start<0||end<start)throw Error('Missing Q × Q encore')
      return "import {lookingGlass} from '../ru-looking-glass'\n"+code.slice(0,start)+'q:lookingGlass,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-looking-glass')){
      const table='export const encores:Record<string,Props>={'
      if(!code.includes(table))throw Error('Missing prop table')
      return "import {lookingGlassProps} from '../ru-looking-glass/props'\n"+code.replace(table,table+'qq:lookingGlassProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'qq'"))return code.replace(keys,keys+",'qq'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'qxq-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'qxq-encore':.418,")
    }
    if(id.endsWith('/src/art/show.ts')&&!process.env.NO_SHOT&&!code.includes('lookingGlassPath')){
      code="import {lookingGlassPath} from '../../work/ru-looking-glass/framing'\n"+
        code.replace('const marks=isOvation(spec)?','const marks=isLookingGlass(spec)?lookingGlassPath:isOvation(spec)?')
      if(code.includes('lookingGlassShot'))return code
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture framing')
      return "import {lookingGlassShot,isLookingGlass} from '../../work/ru-looking-glass/framing'\n"+
        code.replace('const centre=','const centre=isLookingGlass(spec)||').replace(lens,
          "else if(isLookingGlass(spec))this.lens(...lookingGlassShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
