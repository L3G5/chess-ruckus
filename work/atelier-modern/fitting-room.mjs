import {original} from '../atelier-fit/original.mjs'
import { execFileSync } from 'node:child_process'

// The torso before this change. Keep the baseline available after integration.
export const baseline=execFileSync('git',['cat-file','blob','e6e85bd0c3f70657c1ef90f879ddbca7400e897e'],{encoding:'utf8'})
export function fittingRoom(label) {
  return {
    name:'costume-studio', enforce:'pre',
    transform(code,id){
      if (label==='live') return
      const archived=original(id)
      if(archived)code=archived
      if(id.endsWith('/work/wardrobe/index.ts'))return code
      if (id.endsWith('/work/wardrobe/tailor.ts')) {
        if(label==='before')return baseline
        if(code.includes('../atelier-modern'))return code
        return code.replace('export function tailor(m:Clay,f:Fit,skin:string) {',
          "import { modernTailor } from '../atelier-modern'\nexport function tailor(m:Clay,f:Fit,skin:string) {\n  if(f.modern)return modernTailor(m,f,skin)")
      }
      if(id.endsWith('/src/art/player.ts')&&!code.includes('this.head.scale.setScalar(.91'))return code
        .replace('this.head.scale.setScalar(Math.min(1,scaleY/.6))',
          'this.head.scale.setScalar(.91*Math.min(1,scaleY/.6)); this.head.position.z+=.008;this.head.position.y-=.017*Math.min(1,scaleY)')
      if(id.endsWith('/work/ru-tailoring/fit.ts'))return code
        .replace('feminine?.077:.091','feminine?.071:.082')
        .replace('[1,1,.94,.73,.46,.4]','[1,1,1.28,1.23,.76,.44]')
        .replace('r*.917,r*.917,.007','r*.97,r*.915,.009')
      if(id.endsWith('/work/wardrobe/limbs.ts'))return code
        .replace('-.058,.002','-.044,.002').replace('-.053,radius*.49','-.04,radius*.49')
        .replace('-.037,radius*.82','-.029,radius*.82')
      if(id.endsWith('/work/ru-materials/finish.ts'))return code
        .replace('1-.77*collar-.48*joint','1-.61*collar-.34*joint')
    }
  }
}
