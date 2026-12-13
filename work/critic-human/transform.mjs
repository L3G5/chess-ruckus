// Narrow Vite-only studies. All source files remain on disk as found.
import {execFileSync} from 'node:child_process'

// Pin only the old studies to their original art. Use any other label
// (for example live) to inspect the game and current assets together.
const originals=[
  'src/art/player.ts','work/portraits/index.ts','work/portraits/expression.ts',
  'work/portraits/hair.ts','work/wardrobe/cut.ts','work/wardrobe/limbs.ts','work/wardrobe/tailor.ts',
]
export function experiment(label) {
  if(!['reference','tilt','pawn','lift','liftperf','eyes'].includes(label))return
  const files=new Map(originals.map(f=>[f,execFileSync('git',['show','4d89989:'+f],{encoding:'utf8'})]))
  return {
    name:'human-art-study',enforce:'pre',
    transform(code,id){
      const path=originals.find(f=>id.endsWith('/'+f))
      if(!path)return
      code=files.get(path)
      if(label.includes('eyes')&&id.endsWith('/work/portraits/expression.ts')){
        return code
          .replace('(1-t*t)*16.9-.019*y*y','(1-t*t)*13.1-.016*y*y')
          .replace('[-.11,.6,2,6.9,13,21]','[-.11,.6,2,8.9,18,28]')
          .replace('[1.2,1.5,2,1.62,.3,-2.5]','[1.2,1.5,2,1.42,.5,-.62]')
          .replace('const z=mix(d,backing,ease((v-.23)/.77))+gaps[j]-3.8*ease((abs(t)-.79)/.21)*v',
            'const z=mix(d,backing,ease(upper?(v-.23)/.77:(v-.18)/.71))+gaps[j]-(upper?3.8:1.1)*ease((abs(t)-.79)/.21)*v')
          .replace('h.f?.61:.36','h.f?.52:.33')
          .replace('.16+h.age*.34','.08+h.age*.32')
          .replace('j===3?1.19:!upper?1.08:1','j===3?1.19:!upper&&j<4?1.07:1')
      }
      if(label.includes('lift')&&id.endsWith('/src/art/player.ts')){
        const mark='Math.min(this.photo ? .71 : .566,lookUp*(this.photo?1.19:.95))'
        if(!code.includes(mark))throw Error('Unknown head control')
        const study="(this.photo ? Math.min(.71,lookUp*1.19) : this.piece.role==='p' ? Math.min(.819,lookUp*.95+.08*Math.min(1,Math.max(0,(lookUp-.46)/.17))) : Math.min(.566,lookUp*.95))"
        return code.replace(mark,label.includes("perf")?"(window.trial?"+study+":"+mark+")":study)
      }
      if(label.includes('pawn')&&id.endsWith('/src/art/player.ts')){
        const mark='this.photo ? .71 : .566'
        if(!code.includes(mark))throw Error('Unknown head control')
        return code.replace(mark,"this.photo ? .71 : this.piece.role==='p' ? .805 : .566")
      }
      if(label.includes('tilt')&&id.endsWith('/src/art/player.ts')){
        const mark='this.photo ? .71 : .566'
        if(!code.includes(mark))throw Error('Unknown head control')
        return code.replace(mark,'this.photo ? .71 : .74')
      }
      return code
    }
  }
}
