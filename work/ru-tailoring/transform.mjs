import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

const targets=['work/wardrobe/cut.ts','work/wardrobe/tailor.ts','work/wardrobe/limbs.ts']
const paths=new Map(targets.map(path=>[resolve(path),path]))

// Hold the original hands, arm solver, and wardrobe constant for comparisons.
// The live mode bypasses this hook entirely.
export function sourceAt(label,path){
  if(label==='live'||path==='work/ru-tailoring/fit.ts')return readFileSync(path,'utf8')
  const base=execFileSync('git',['show','4d89989:'+path],{encoding:'utf8'})
  if(label==='reference')return base
  switch(path){
    case 'work/wardrobe/cut.ts':
      return base
        .replace('loop=false, reverse=false)', 'loop=false, reverse=false, light?:(i:number,j:number)=>number)')
        .replace('const xyz:number[]=[], triangles:number[]=[]', 'const xyz:number[]=[], triangles:number[]=[], shades:number[]=[]')
        .replace('xyz.push(...at(i,j))','xyz.push(...at(i,j))\n    if(light) shades.push(light(i,j))')
        .replace('  g.computeVertexNormals()',"  if(light) g.setAttribute('occlusion',new Float32BufferAttribute(shades,1))\n  g.computeVertexNormals()")
        .replace('cuts=24, dart?:Dart)', 'cuts=24, dart?:Dart, light?:(a:number,i:number)=>number)')
        .replace('  },true)\n}', '  },true,false,light?(i,j)=>light(tau*j/cuts,i):undefined)\n}')
    case 'work/wardrobe/tailor.ts':{
      const start=base.indexOf('  const r=feminine?.077')
      const end=base.indexOf('  shape(m,guard?',start)
      if(start<0||end<0)throw Error('neck pattern missing')
      return "import { neckline, collarSlope } from '../ru-tailoring/fit'\n"+
        base.slice(0,start).replace('shoulder:s, eye, feminine','shoulder:s, feminine')+
        "  neckline(m,f,skin)\n"+
        base.slice(end)
          .replace("s+.117,.08,.08]])","s+.117,.08,.08]],24,collarSlope)")
          .replace("s+.115,.086,.081]])","s+.115,.086,.081]],24,collarSlope)")
    }
    case 'work/wardrobe/limbs.ts':
      return "import { crease } from '../ru-tailoring/fit'\n"+base
        .replace('([x,y,z],a,i)=>[x,y+(i>=5&&i<=9?.014*Math.sin(a+i*.59):0),z*1.05]',"...crease(f,false)")
        .replace('([x,y,z],a,i)=>[x,y+(i>=5&&i<=10?.016*Math.sin(a+i*.72):0),z]',"...crease(f,true)")
    default:return base
  }
}

export const experiment=label=>({name:'ru-tailoring',enforce:'pre',load(id){
  const path=paths.get(id)
  if(path&&label!=='live')return sourceAt(label,path)
}})
