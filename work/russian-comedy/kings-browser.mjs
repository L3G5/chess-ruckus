import {testMoves} from './move-browser.mjs'

await testMoves('kings',[
  ['k2','modern','ru',43,'.25',.575],
  ['k7','court','en',42,'.5',.62],
  ['k5','festival','ru',43,'1',.542,true],
  ['k10','medieval','en',43,'1.5',.638,true],
],[
  ['король с медалями','k2'],['king with medals','k2'],
  ['король с компасом','k7'],['king with a compass','k7'],
  ['король с валенком','k5'],['king with a felt boot','k5'],
  ['король с зонтом','k10'],['king with an umbrella','k10'],
])
