// Rehearse through the real catalogue, move sampler and renderer before
// installation. Keep the production hooks once they exist.
export function insert(){
  return {name:'rehearse-slate',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-slate')){
      const start=code.indexOf("b: ['Cut!'")
      const end=code.indexOf('\n    r:',start)
      if(start<0||end<start)throw Error('Missing Q × B encore')
      return "import {slate} from '../ru-slate'\n"+code.slice(0,start)+'b:slate,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-slate')){
      if(!code.includes('qb:{lead:slate}'))throw Error('Missing Q × B prop')
      return "import {slateProps} from '../ru-slate/props'\n"+code.replace('qb:{lead:slate}','qb:slateProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'qb'"))return code.replace(keys,keys+",'qb'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'qxb-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'qxb-encore':.660,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('slateShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('No capture shot')
      code=code.replace("const centre=isAfterYou(spec)","const centre=isSlate(spec)||isAfterYou(spec)")
      return "import {slateShot,isSlate} from '../../work/ru-slate/framing'\n"+
        code.replace(lens,"else if(isSlate(spec))this.lens(...slateShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
