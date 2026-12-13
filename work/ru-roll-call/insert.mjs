// Register for rehearsal only. Existing production hooks take priority.
export function insert(){
  return {name:'rehearse-roll-call',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-roll-call')){
      const start=code.indexOf("p: ['Drill practice'")
      const end=code.indexOf('\n    n:',start)
      if(start<0||end<start)throw Error('Missing R × P encore')
      return "import {rollCall} from '../ru-roll-call'\n"+code.slice(0,start)+'p:rollCall,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-roll-call')){
      const table='export const encores:Record<string,Props>={'
      if(!code.includes(table))throw Error('Missing encore builders')
      return "import {rollCallProps} from '../ru-roll-call/props'\n"+code.replace(table,table+'\n  rp:rollCallProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'rp'"))return code.replace(keys,keys+",'rp'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'rxp-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'rxp-encore':.523,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('rollCallShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('No capture shot')
      if(!process.env.NO_MARK)code=code.replace("const mark=isAfterYou(spec)?.5:", "const mark=isAfterYou(spec)||isRollCall(spec)?.5:")
      return "import {rollCallShot,isRollCall} from '../../work/ru-roll-call/framing'\n"+
        code.replace(lens,"else if(isRollCall(spec))this.lens(...rollCallShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
