// Rehearse the shot through the game's routes, before or after integration.
export function insert(){
  return {name:'rehearse-budget',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-budget')){
      const start=code.indexOf("q: ['The royal budget'")
      const end=code.indexOf("\n  },",start)
      if(start<0||end<start)throw Error('Missing K × Q encore')
      return "import {budget} from '../ru-budget'\n"+code.slice(0,start)+'q:budget,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-budget')){
      if(!code.includes('kq:{lead:budget}'))throw Error('Missing coin')
      return "import {budgetProps} from '../ru-budget/props'\n"+code.replace('kq:{lead:budget}','kq:budgetProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('Missing camera side')
      if(!keys.includes("'kq'"))return code.replace(keys,keys+",'kq'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'kxq-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'kxq-encore':.396,")
    }
    if(id.endsWith('/src/art/show.ts')&&!code.includes('budgetShot')&&!process.env.NO_SHOT){
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture shot')
      code=code.replace('const centre=','const centre=isBudget(spec)||')
      return "import {budgetShot,isBudget} from '../../work/ru-budget/framing'\n"+
        code.replace(lens,"else if(isBudget(spec))this.lens(...budgetShot(focus,height,clip.angle!,clock,t,move.from!,move.to),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
