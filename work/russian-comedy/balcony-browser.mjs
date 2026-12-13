import {testMoves} from './move-browser.mjs'

await testMoves('balcony',[
  ['nxp-encore','medieval','ru',42,'.5',.37,true],
  ['qxn-encore','festival','ru',43,'1',.5,true],
  ['nxp-encore','court','en',43,'1.5',.614],
  ['qxn-encore','modern','en',42,'.25',.388],
  ['bxp-encore','modern','ru',43,'.5',.588,true],
  ['kxr-encore','court','en',43,'1',.575,true],
  ['bxp-encore','medieval','en',42,'1.5',.474],
  ['kxr-encore','festival','ru',42,'.25',.568],
],[
  ['шарф лётчик','nxp-encore'],['spring pilot','nxp-encore'],
  ['духи облако','qxn-encore'],['perfume flower','qxn-encore'],
  ['золотая рыбка','bxp-encore'],['goldfish','bxp-encore'],
  ['балконы','kxr-encore'],['revolving spin','kxr-encore'],
])
