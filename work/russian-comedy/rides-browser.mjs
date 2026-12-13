import {testMoves} from './move-browser.mjs'

await testMoves('rides',[
  ['nxp','court','ru',42,'.5',.476,true],
  ['nxr','modern','en',43,'1',.43,true],
  ['nxq','medieval','ru',42,'.25',.38,true],
  ['bxn','festival','en',42,'1.5',.724],
  ['pxb','modern','ru',42,'1',.244,true],
],[
  ['поручень','nxp'],['конь шлагбаум','nxr'],['cab horn','nxq'],['слон икота','bxn'],
  ['paper concertina','pxb'],['knight turnstile','nxr'],['оглавлением','pxb'],['knight buckle','nxp'],
])
