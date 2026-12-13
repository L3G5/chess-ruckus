// Rehearse the new performance without patching the shared stage.
// Every hook checks whether it has already been installed.
export function insert(){
  return {name:'rehearse-carpet',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/src/art/show.ts')&&!code.includes('carpetShot')&&!process.env.NO_SHOT){
      const room='move.from!==null&&needsHeadroom(spec))return lessonRoom'
      if(code.includes(room))code=code.replace(room,'move.from!==null&&(needsHeadroom(spec)||isCarpet(spec)))return lessonRoom')

      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture framing')
      return "import {carpetShot,isCarpet} from '../../work/ru-carpet/framing'\n"+
        code.replace('const centre=','const centre=isCarpet(spec)||').replace(lens,
          "else if(isCarpet(spec))this.lens(...carpetShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-carpet')){
      const start=code.indexOf("q: ['Red carpet inspection'")
      const end=code.indexOf('\n  },',start)
      if(start<0||end<start)throw Error('Missing R × Q encore')
      return "import {carpet} from '../ru-carpet'\n"+code.slice(0,start)+'q:carpet,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-carpet')){
      const table='rq:{shared:carpet}'
      if(!code.includes(table))throw Error('Missing carpet builder')
      return "import {carpetProps} from '../ru-carpet/props'\n"+code.replace(table,'rq:carpetProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'rq'"))return code.replace(keys,keys+",'rq'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'rxq-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'rxq-encore':.573,")
    }
  }}
}
