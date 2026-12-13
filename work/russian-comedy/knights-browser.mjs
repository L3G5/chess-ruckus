import {testMoves} from './move-browser.mjs'

await testMoves('knights',[
  ['n1','modern','ru',43,'.25',.439],
  ['n6','medieval','en',42,'.5',.638,true],
  ['n8','court','ru',43,'1',.589,true],
  ['n9','festival','en',42,'1.5',.604],
],[
  ['конь на лыжах','n1'],['horse on skis','n1'],
  ['конь с дудкой','n6'],['knight with a party blower','n6'],
  ['конь с барабаном','n8'],['snare drum','n8'],
  ['лошадка с петухом','n9'],['knight with a weather vane','n9'],
])
