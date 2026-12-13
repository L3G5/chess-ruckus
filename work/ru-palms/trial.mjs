import {execFileSync} from 'node:child_process'

// Freeze sleeve and arm code on both sides of the comparison.
export const baseline=execFileSync('git',['show','21e82d1a:work/wardrobe/limbs.ts'],{encoding:'utf8'})

export function revision(version) {
  if(version==='before')return baseline
  const file=version==='after'?'fingers':version
  if(!/^[a-z0-9-]+$/.test(file))throw Error('Unknown study')
  const palm=baseline.indexOf('// Palm faces')
  const end=baseline.indexOf('// Measurements',palm)
  if(palm===-1||end===-1)throw Error('Hand section missing')
  return "import { fingers, type HandPose } from '../ru-palms/"+file+"'\n"+
    baseline.slice(0,palm).replace('Gesture, ','').replace('cord, ','').replace('shape, tint','shape')+
    baseline.slice(end)
}

export function study(version) {
  const fixed=['src/art/player.ts','src/art/humans.ts','work/portraits/index.ts',
    'work/portraits/expression.ts','work/wardrobe/tailor.ts','work/wardrobe/millinery.ts']
  const snapshots=fixed.map(file=>[file,execFileSync('git',['show','21e82d1a:'+file],{encoding:'utf8'})])
  return {
    name:'hand-study',enforce:'pre',
    transform(_,id){
      for(const [file,source] of snapshots)if(id.endsWith('/'+file))return source
      if(id.endsWith('/work/wardrobe/limbs.ts'))return revision(version)+'\nexport {fingers}\n'
    }
  }
}
