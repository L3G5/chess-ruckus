// Mount only missing links so the same review runs before and after registration.
export function insert(){
  return {name:'rehearse-counting',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/work/encore/index.ts')&&!code.includes('ru-counting')){
      const start=code.indexOf("b: ['Hide and seek'")
      const end=code.indexOf('\n    r:',start)
      if(start<0||end<start)throw Error('Missing K × B encore')
      return "import {counting} from '../ru-counting'\n"+code.slice(0,start)+'b:counting,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')&&!code.includes('ru-counting')){
      const line='export const encores:Record<string,Props>={'
      if(!code.includes(line))throw Error('Missing table')
      return "import {countingProps} from '../ru-counting/props'\n"+code.replace(line,line+'\n  kb:countingProps,')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('Missing camera side')
      if(!keys.includes("'kb'"))return code.replace(keys,keys+",'kb'")
    }
    if(id.endsWith('/src/library/pace.ts')&&!code.includes("'kxb-encore'")){
      return code.replace('const captureStills:Record<string,number>={',"const captureStills:Record<string,number>={\n  'kxb-encore':.495,")
    }
    if(id.endsWith('/src/art/show.ts')&&!process.env.NO_SHOT){
      const room=code.split('\n').find(x=>x.includes('return lessonRoom(stage,'))
      if(room&&!room.includes('isCounting'))code=code.replace(room,room.replace('isOvation(spec)','isCounting(spec)||isOvation(spec)'))
      if(!code.includes('countingPath')){
        code="import {countingPath} from '../../work/ru-counting/framing'\n"+
          code.replace('const marks=isLookingGlass(spec)?','const marks=isCounting(spec)?countingPath:isLookingGlass(spec)?')
      }
      if(!code.includes('countingWide')){
        code="import {countingWide} from '../../work/ru-counting/framing'\n"+
          code.replace('this.stage.widen(clip.room*jumpWeight(t))','this.stage.widen(isCounting(clip.spec)?countingWide(clip.room,t):clip.room*jumpWeight(t))')
      }
      if(code.includes('countingShot'))return code
      const lens="else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)"
      if(!code.includes(lens))throw Error('Missing capture shot')
      code=code.replace('const centre=','const centre=isCounting(spec)||')
      return "import {countingShot,isCounting} from '../../work/ru-counting/framing'\n"+
        code.replace(lens,"else if(isCounting(spec))this.lens(...countingShot(focus,height,clip.angle!,clock,t,move.from!,move.to),clip.dialogue?this.captionBand:0)\n    "+lens)
    }
  }}
}
