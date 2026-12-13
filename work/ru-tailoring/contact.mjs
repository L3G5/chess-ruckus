import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const {PNG}=createRequire(import.meta.url)('../../node_modules/playwright-core/lib/utilsBundle.js')
const [labels,shots,dimensions='415,259,649,321']=process.argv.slice(2)
const [x,y,w,h]=dimensions.split(',').map(Number)
const columns=labels.split(','),rows=shots.split(',')
const sheet=new PNG({width:columns.length*w,height:rows.length*h})
for(const [row,shot] of rows.entries())for(const [col,label] of columns.entries()){
  const frame=PNG.sync.read(readFileSync(new URL('./screens/'+label+'/'+shot+'.png',import.meta.url)))
  PNG.bitblt(frame,sheet,x,y,w,h,w*col,h*row)
}
writeFileSync(new URL('./screens/comparison.png',import.meta.url),PNG.sync.write(sheet))
