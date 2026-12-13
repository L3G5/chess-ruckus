// Rehearse in the game through Vite while the part is still in the wings.
// The integrated version takes precedence when present.
export function insert(){
  return {name:'rehearse-ovation',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-ovation')){
      const start=code.indexOf("p: ['An audience of one'")
      const end=code.indexOf('\n    n:',start)
      if(start<0||end<start)throw Error('Missing Q × P encore')
      return "import {ovation} from '../ru-ovation'\n"+code.slice(0,start)+'p:ovation,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-ovation')){
      const table='export const encores:Record<string,Props>={'
      if(!code.includes(table))throw Error('Missing prop table')
      return "import {ovationProps} from '../ru-ovation/props'\n"+code.replace(table,table+'qp:ovationProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'qp'"))return code.replace(keys,keys+",'qp'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'qxp-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'qxp-encore':.635,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('ovationPath')&&!process.env.NO_SHOT){
      code=code.replace('const marks=isSplashZone(spec)?splashPath:[]','const marks=isOvation(spec)?ovationPath:isSplashZone(spec)?splashPath:[]')
      const path="import {ovationPath} from '../../work/ru-ovation/framing'\n"
      if(code.includes('ovationShot'))return path+code
      code=path+code
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture framing')
      code=code.replace('needsHeadroom(spec)||','isOvation(spec)||needsHeadroom(spec)||')
      return "import {ovationShot,isOvation} from '../../work/ru-ovation/framing'\n"+
        code.replace('const centre=','const centre=isOvation(spec)||').replace(lens,
          "else if(isOvation(spec))this.lens(...ovationShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
