// Run the original checks against a locally substituted wardrobe. Keep the
// game's own geometry cache and source files out of the experiment.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve,relative,dirname} from 'node:path'
import {fittingRoom} from './fitting-room.mjs'
const plugin=fittingRoom('trial')
const dir=resolve('work/atelier-modern/drafts/trial')
const sources=['work/portraits/index.ts','work/wardrobe/cut.ts','work/wardrobe/tailor.ts','work/wardrobe/limbs.ts',
  'work/wardrobe/index.ts','work/ru-materials/finish.ts','work/ru-tailoring/fit.ts',
  'work/wardrobe/wardrobe.test.ts','work/ru-materials/materials.test.ts',
  'work/atelier-modern/index.ts','work/atelier-modern/modern.test.ts']
for(const source of sources){
  const file=dir+'/'+source
  const raw=readFileSync(source,'utf8')
  const changed=plugin.transform(raw,resolve(source))??raw
  const code=changed.replace(/from '(\.[^']+)'/g,(line,path)=>{
    const target=resolve(dirname(source),path)
    const sub=relative(process.cwd(),target)
    if(sources.includes(sub+'.ts')||sources.includes(sub+'/index.ts'))return line
    return "from '"+relative(dirname(file),target)+"'"
  })
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,code)
}
