// Place both viewport captures on the same sheet without resampling.
import { createRequire } from 'node:module'
import { readFileSync,writeFileSync } from 'node:fs'
const {PNG}=createRequire(import.meta.url)('../../node_modules/playwright-core/lib/utilsBundle.js')
const path=name=>new URL('./screens/'+name+'.png',import.meta.url)
const crops={
  'clip-guard':[35,28,931,500],'clip-court':[174,68,685,462],'clip-king':[88,0,817,553],
  'clip-rook':[79,0,824,539],'clip-knight':[249,2,493,548],'clip-bishop':[20,30,974,524],
  'phone-w':[0,0,390,844],'phone-b':[0,0,390,844],
}
for(const [name,[x,y,w,h]] of Object.entries(crops)){
  const sheet=new PNG({width:w*2,height:h})
  for(const [j,label] of ['original','final'].entries()){
    const frame=PNG.sync.read(readFileSync(path(label+'-'+name)))
    PNG.bitblt(frame,sheet,x,y,w,h,j*w,0)
  }
  writeFileSync(path('pair-'+name),PNG.sync.write(sheet))
}
