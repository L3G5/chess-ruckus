import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,relative,dirname} from 'node:path'
import {sourceAt} from './transform.mjs'

// Separate copies keep the geometry caches independent in the paired probes.
const dir=resolve('work/ru-tailoring')
const sources=['work/wardrobe/cut.ts','work/wardrobe/tailor.ts','work/wardrobe/limbs.ts',
  'work/wardrobe/index.ts','work/ru-materials/finish.ts','work/ru-tailoring/fit.ts',
  'work/wardrobe/wardrobe.test.ts']
for(const source of sources)for(const label of ['reference','final']){
  const file=dir+'/.cache/'+label+'/'+source
  const code=sourceAt(label,source).replace(/from '(\.[^']+)'/g,(line,path)=>{
    const sub=relative(process.cwd(),resolve(dirname(source),path))+'.ts'
    if(sources.includes(sub))return line
    return "from '"+relative(dirname(file),resolve(dirname(source),path))+"'"
  })
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,code)
}
