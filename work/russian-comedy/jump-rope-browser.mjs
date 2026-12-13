import {testMoves} from './move-browser.mjs'

await testMoves('jump-rope',[
  ['n14','court','ru',42,'.25',.43,true],
  ['n12','modern','en',43,'.5',.426,true],
  ['n13','festival','ru',42,'1',.483,true],
  ['n13','court','en',43,'1.5',.695],
  ['n14','medieval','en',43,'1',.633],
  ['n12','festival','ru',42,'1.5',.781],
],[
  ['скакалка конь','n14'],['jump handles','n14'],
  ['мороженое палочка','n13'],['chocolate stick','n13'],
  ['весы стрелка','n12'],['scales dial','n12'],
])
