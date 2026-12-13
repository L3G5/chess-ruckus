import {testMoves} from './move-browser.mjs'

await testMoves('house',[
  ['bxq','modern','ru',42,'1',.445,true],
  ['rxn','medieval','en',42,'.5',.55],
  ['rxb','festival','ru',43,'1.5',.535,true],
  ['rxq','court','ru',42,'.25',.521],
  ['qxb','modern','en',43,'1',.565,true],
  ['qxr','medieval','ru',42,'.5',.631],
],[
  ['линейка буквой г','rxn'],['слон получает зарплату','bxq'],['ладья шикает на слона','rxb'],
  ['билетёр кресло','rxq'],['слон с камертоном','qxb'],['балкону не видно','qxr'],
  ['queen microphone','bxq'],['knight folding ruler','rxn'],['rook loud neighbours','rxb'],
  ['royal box seat','rxq'],['tuning fork','qxb'],['rook balcony','qxr'],
  ['I am the balcony','qxr'],['в меня два раза','qxb'],['вы бывали на исповеди','bxq'],['У нас прямой эфир.','bxq','modern'],
])
