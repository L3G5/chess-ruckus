import {testMoves} from './move-browser.mjs'

await testMoves('fair',[
  ['pxn-encore','modern','ru',43,'.5',.238,true],
  ['pxb-encore','medieval','en',43,'1.5',.407,true],
  ['pxr-encore','festival','ru',42,'1',.68,true],
  ['pxn-encore','court','en',42,'.25',.68],
  ['pxb-encore','festival','ru',42,'.5',.771],
  ['pxr-encore','modern','en',43,'1.5',.538],
],[
  ['варежка пластырь','pxn-encore'],['sugar thumb','pxn-encore'],
  ['будильник ключик','pxb-encore'],['clockwork alarm','pxb-encore'],
  ['домкрат планка','pxr-encore'],['seesaw gauge','pxr-encore'],
])
