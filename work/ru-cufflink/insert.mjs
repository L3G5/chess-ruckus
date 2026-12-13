// Rehearse the shot through the game's routes, before or after integration.
export function insert(){
  return {name:'rehearse-cufflink',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-cufflink')){
      const start=code.indexOf("n: ['Royal dentist'")
      const end=code.indexOf('\n    b:',start)
      if(start<0||end<start)throw Error('Missing K × N encore')
      return "import {cufflink} from '../ru-cufflink'\n"+code.slice(0,start)+'n:cufflink,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-cufflink')){
      if(!code.includes('kn:{lead:tooth}'))throw Error('Missing tooth')
      return "import {cufflinkProps} from '../ru-cufflink/props'\n"+code.replace('kn:{lead:tooth}','kn:cufflinkProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('Missing camera side')
      if(!keys.includes("'kn'"))return code.replace(keys,keys+",'kn'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'kxn-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'kxn-encore':.660,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('cufflinkShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture shot')
      code=code.replace('const centre=','const centre=isCufflink(spec)||')
      return "import {cufflinkShot,isCufflink} from '../../work/ru-cufflink/framing'\n"+
        code.replace(lens,"else if(isCufflink(spec))this.lens(...cufflinkShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
