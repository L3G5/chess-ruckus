// Rehearse through the real catalogue, move sampler and renderer before
// installation. Keep the production hooks once they exist.
export function insert(){
  return {name:'rehearse-flatpack',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-flatpack')){
      const start=code.indexOf("r: ['Flat-pack fortress'")
      const end=code.indexOf('\n    q:',start)
      if(start<0||end<start)throw Error('Missing R × R encore')
      return "import {flatpack} from '../ru-flatpack'\n"+code.slice(0,start)+'r:flatpack,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-flatpack')){
      if(!code.includes('rr:{lead:bolt}'))throw Error('Missing R × R prop')
      return "import {flatpackProps} from '../ru-flatpack/props'\n"+code.replace('rr:{lead:bolt}','rr:flatpackProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'rr'"))return code.replace(keys,keys+",'rr'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'rxr-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'rxr-encore':.754,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('flatpackShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('No capture shot')
      code=code.replace("const centre=isAfterYou(spec)","const centre=isFlatpack(spec)||isAfterYou(spec)")
      return "import {flatpackShot,isFlatpack} from '../../work/ru-flatpack/framing'\n"+
        code.replace(lens,"else if(isFlatpack(spec))this.lens(...flatpackShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
