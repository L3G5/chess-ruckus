// The production clearance probe, narrowed to these two scenes in memory.
// Node 22, run with --import tsx. No game files are changed.
import './cast.mjs'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {transform} from 'esbuild'
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})
let src=readFileSync('work/ru-staging/check.ts','utf8')
src=src.replace('for (const spec of specs) {',`for (const spec of specs) {
  if(!['pp','kb'].includes(spec.role+spec.captured))continue`)
  .replace('for (const spec of specs) for (const t of contact)',"for (const spec of specs.filter(s=>['pp','kb'].includes(s.role+s.captured))) for (const t of contact)")
  .replace('for (const { clip, gap, t, angle } of flagged)','for (const { clip, gap, t, angle } of all)')
  .replaceAll(/from '([^']+)'/g,(_,path)=>`from 'file://${path.startsWith('.')?resolve('work/ru-staging',path)+'.ts':resolve('node_modules/three/build/three.module.js')}'`)
if(process.env.DENSE) src=src.replace('length: 101','length: 201').replace('i / 100','i / 200')
  .replace('[-180, -135, -90, -45, 0, 45, 90, 135, 180]','Array.from({length:25},(_,i)=>(i-12)*15)')
const source=(await transform(src,{loader:'ts',format:'esm',target:'es2022'})).code
for(const set of (process.env.SETS??'festival,court,medieval,modern').split(','))for(const degrees of (process.env.DEGREES??'34,54').split(',')){
  console.log(set,degrees)
  process.argv=['node','probe','--'+set,'--elevation='+degrees,'--sweep',...(process.env.SEEDS??'12,42,43,44').split(',')]
  const body=source+'\n//'+set+degrees
  await import('data:text/javascript;base64,'+Buffer.from(body).toString('base64'))
}
