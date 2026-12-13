// Rehearse locally while the release links are being installed.
export function insert(){
  return {name:'rehearse-launch-window',enforce:'pre',transform(code,id){
    if(!process.env.REHEARSE||process.env.BASELINE||code.includes('ru-launch-window'))return
    if(id.endsWith('/src/art/show.ts')){
      return "import {isLaunchWindow} from '../../work/ru-launch-window/framing'\n"+
        code.replaceAll('isPonyParade(spec)','isPonyParade(spec)||isLaunchWindow(spec)')
    }
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("r: ['Launch window'")
      const end=code.indexOf('\n    q:',start)
      if(start<0||end<start)throw Error('Missing B × R encore')
      return "import {launchWindow} from '../ru-launch-window'\n"+code.slice(0,start)+'r: launchWindow,'+code.slice(end)
    }
    if(id.endsWith('/work/props/captures.ts')){
      if(!code.includes('br:{shared:exhaust}'))throw Error('Missing encore props')
      return "import {launchWindowProps} from '../ru-launch-window/props'\n"+
        code.replace('br:{shared:exhaust}','br:launchWindowProps')
    }
    if(id.endsWith('/work/props/index.ts')){
      const keys=code.match(/const nearEncores=new Set\(\[(.*)\]\)/)?.[1]
      if(!keys)throw Error('No camera-side props')
      if(!keys.includes("'br'"))return code.replace(keys,keys+",'br'")
    }
  }}
}
