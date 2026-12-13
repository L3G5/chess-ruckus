// Rehearse before the host registers the act. Installed links take precedence.
export function insert(){
  return {name:'rehearse-splash-zone',enforce:'pre',transform(code,id){
    if(process.env.BASELINE)return
    if(id.endsWith('/src/art/show.ts')&&!code.includes('splashPath')&&!process.env.NO_PATH){
      const hook='    return heads'
      if(!code.includes(hook))throw Error('Missing speech path')
      code=code.replace(hook,`    if(isSplashZone(spec))for(const [u,y,x=0,z=0] of splashPath){
      const at=center(move.from).lerp(center(move.to),u)
      at.x+=x
      at.y+=y
      at.z+=z
      heads.push(this.stage.project(at))
    }
`+hook)
      if(code.includes('ru-splash-zone'))return code.replace('import {isSplashZone}', 'import {isSplashZone,splashPath}')
    }
    if(code.includes('ru-splash-zone'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("b: ['Splash zone'")
      const end=code.indexOf('\n    r:',start)
      if(start<0||end<start)throw Error('Missing N × B encore')
      return "import {splashZone} from '../ru-splash-zone'\n"+code.slice(0,start)+'b: splashZone,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')){
      const start=code.indexOf('function splash(root')
      const end=code.indexOf('function watch(root',start)
      if(start<0||end<start||!code.includes('nb:{shared:splash}'))throw Error('Missing splash props')
      return "import {splashZoneProps} from '../ru-splash-zone/props'\n"+
        code.slice(0,start).replace('nb:{shared:splash}','nb:splashZoneProps')+code.slice(end)
    }
    if(id.endsWith('/src/art/show.ts')){
      const room='if(!this.mini&&move.from!==null&&isFlyingLesson(spec))'
      const shot='if(isFlyingLesson(spec))this.lens('
      if(!code.includes(room)||!code.includes(shot))throw Error('Missing air shot')
      return "import {isSplashZone,splashPath} from '../../work/ru-splash-zone/framing'\n"+
        code.replaceAll('isFlyingLesson(spec)','(isFlyingLesson(spec)||isSplashZone(spec))')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'nb'"))return code.replace(keys,keys+",'nb'")
    }
  }}
}
