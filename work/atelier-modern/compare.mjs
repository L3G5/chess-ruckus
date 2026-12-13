import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const {PNG}=createRequire(import.meta.url)('../../node_modules/playwright-core/lib/utilsBundle.js')
const [compare='before,final',...shots]=process.argv.slice(2)
const labels=compare.split(',')
const source=new URL('./screens/',import.meta.url)
const output=new URL('./'+labels.join('-')+'/',source)
mkdirSync(output,{recursive:true})
const crops={
  office:[33,71,945,466],bishop:[0,55,1020,525],queen:[210,41,570,526],king:[70,0,870,560],
  rook:[56,0,922,564],knight:[250,1,461,562],
  back:[40,250,2470,265],
}
for(const name of shots){
  const images=labels.map(label=>PNG.sync.read(readFileSync(new URL(label+'/'+name+'.png',source))))
  const [x,y,w,h]=crops[name]??[0,0,images[0].width,images[0].height]
  const vertical=w>1300
  const sheet=new PNG({width:w*(vertical?1:labels.length),height:h*(vertical?labels.length:1)})
  for(const [i,frame] of images.entries())PNG.bitblt(frame,sheet,x,y,w,h,vertical?0:w*i,vertical?h*i:0)
  writeFileSync(new URL('./'+name+'.png',output),PNG.sync.write(sheet))
}
