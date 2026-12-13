import { createServer } from 'vite'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const base=resolve('work/atelier-medieval')
process.env.TMPDIR=base+'/drafts'
mkdirSync(process.env.TMPDIR,{recursive:true})
// Hold the neighbouring art constant while the game evolves.
const original=path=>execFileSync('git',['show','1861a69:'+path],{encoding:'utf-8'})
const fixed=new Map(['src/art/player.ts','work/ru-tailoring/fit.ts','work/wardrobe/limbs.ts',
  'work/ru-materials/finish.ts','work/wardrobe/index.ts','work/wardrobe/tailor.ts',
  'work/wardrobe/millinery.ts'].map(path=>[resolve(path),original(path)]))
export function studio(label){
  const plugin={name:'fitting',enforce:'pre',transform(_,id){
    const code=fixed.get(id)
    if(!code)return
    if(id.endsWith('/work/wardrobe/millinery.ts'))return code
    if(id.endsWith('/src/art/player.ts'))return code
      .replace('const person=appearance(piece,era)','const person=appearance(piece,era); person.feminine=globalThis.female??person.feminine')
      .replace('this.head.scale.setScalar(Math.min(1,scaleY/.6))',
        'this.head.scale.setScalar(.91*Math.min(1,scaleY/.6)); this.head.position.z+=.008;this.head.position.y-=.017*Math.min(1,scaleY)')
    if(id.endsWith('/work/ru-tailoring/fit.ts'))return code
      .replace('feminine?.077:.091','feminine?.071:.082')
      .replace('[1,1,.94,.73,.46,.4]','[1,1,1.28,1.23,.76,.44]')
      .replace('r*.917,r*.917,.007','r*.97,r*.915,.009')
    if(id.endsWith('/work/wardrobe/limbs.ts'))return code
      .replace('-.058,.002','-.044,.002').replace('-.053,radius*.49','-.04,radius*.49')
      .replace('-.037,radius*.82','-.029,radius*.82')
    if(id.endsWith('/work/ru-materials/finish.ts'))return code.replace('1-.77*collar-.48*joint','1-.61*collar-.34*joint')
    if(id.endsWith('/work/wardrobe/index.ts'))return code
      .replace("cut+skin,'torso'", "cut+skin+!!globalThis.reference,'torso'")
    if(id.endsWith('/work/wardrobe/tailor.ts')){
      if(label==='original')return code
      return "import {medievalTailor} from '../atelier-medieval/index'\n"+code.replace('  const t=cut(m,f,skin)','  if(!f.modern&&!globalThis.reference)return medievalTailor(m,f,skin)\n  const t=cut(m,f,skin)')
    }
  }}
  return createServer({configFile:false,cacheDir:base+'/drafts/cache',plugins:[plugin],
    server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})

}
