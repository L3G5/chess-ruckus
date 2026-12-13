/** Rehearse against the live game before the two entries are registered. */
export const patch={
  name:'last-petal-preview',enforce:'pre',
  transform(text,id){
    if(process.env.BEFORE||text.includes('ru-last-petal'))return
    if(id.endsWith('/work/choreography/captures.ts')){
      if(!text.includes("p: ['Bouquet for one'"))throw Error('Capture changed')
      return "import { lastPetal } from '../ru-last-petal'\n"+text.replace(/p: \['Bouquet for one'[\s\S]*?\n    }\],/,'p: lastPetal,')
    }
    if(id.endsWith('/work/props/index.ts')){
      if(!text.includes('qp:{lead:bouquet,shared:fallingPetal}'))throw Error('Prop entry changed')
      return "import { lastPetalProps } from '../ru-last-petal/props'\n"+text.replace(/function present\([\s\S]*?function fan\(/,'function fan(')
        .replace('qp:{lead:bouquet,shared:fallingPetal}','qp:lastPetalProps(roses)').replace('const nearProps=new Set([',"const nearProps=new Set(['qp',")
    }
  }
}
