// Keep the original fittings reproducible when running a studio from the
// source checkout. Only these five source files are read from Git.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
const fixed=new Map(['src/art/player.ts','work/wardrobe/index.ts','work/wardrobe/limbs.ts',
  'work/ru-materials/finish.ts','work/ru-tailoring/fit.ts'].map(p=>[resolve(p),p]))
const loaded=new Map()
export function original(id){
  const path=fixed.get(id)
  if(!path)return
  if(!loaded.has(id))loaded.set(id,execFileSync('git',['show','eb09cb6:'+path],{encoding:'utf8'}))
  return loaded.get(id)
}
