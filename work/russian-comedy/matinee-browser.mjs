import {testMoves} from './move-browser.mjs'
await testMoves('matinee',[
  ['pxq','medieval','ru',42,'1',.475,true],
  ['bxp','modern','en',43,'.5',.61,true],
  ['qxp','festival','ru',41,'.25',.685,true],
  ['nxn','court','en',42,'1.5',.423],
],[
  ['поролоновая перчатка','pxq'],['foam glove','pxq'],
  ['микрофон прыгает','bxp'],['interview ducks','bxp'],
  ['лепесток сердечко','qxp'],['petal heart','qxp'],
  ['чокаются','nxn'],['goblets clink','nxn'],
])
