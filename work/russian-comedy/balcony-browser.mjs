import {testMoves} from './move-browser.mjs'

await testMoves('balcony',[
  ['bxp-encore','modern','ru',43,'.5',.588,true],
  ['kxr-encore','court','en',43,'1',.575,true],
  ['bxp-encore','medieval','en',42,'1.5',.474],
  ['kxr-encore','festival','ru',42,'.25',.568],
],[
  ['золотая рыбка','bxp-encore'],['goldfish','bxp-encore'],
  ['балконы','kxr-encore'],['revolving spin','kxr-encore'],
])
