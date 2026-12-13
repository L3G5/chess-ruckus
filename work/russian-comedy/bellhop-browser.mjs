import {testMoves} from './move-browser.mjs'

await testMoves('bellhop',[
  ['bxn-encore','festival','ru',43,'.25',.319,true],
  ['bxb-encore','medieval','en',43,'1',.719,true],
  ['bxr-encore','modern','ru',43,'.5',.908,true],
  ['bxn-encore','court','en',42,'1.5',.843],
  ['bxb-encore','modern','ru',42,'.5',.53],
  ['bxr-encore','court','en',42,'1.5',.604],
],[
  ['подушка циферблат','bxn-encore'],['watch pillow','bxn-encore'],
  ['поклоны пружина','bxb-encore'],['hotel bell','bxb-encore'],
  ['газета луна','bxr-encore'],['newspaper moon','bxr-encore'],
])
