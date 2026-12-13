import {testMoves} from './move-browser.mjs'

await testMoves('queens',[
  ['q11','modern','ru',43,'.25',.656],
  ['q0','court','en',42,'.5',.439],
  ['q4','festival','ru',43,'1',.628,true],
  ['q1','medieval','en',42,'1.5',.48,true],
],[
  ['ферзь с попкорном','q4'],['queen with popcorn','q4'],
  ['ферзь с масками','q0'],['queen with masks','q0'],
  ['ферзь на балалайке','q11'],['queen with a balalaika','q11'],
  ['королева с платочком','q1'],['queen with a silk scarf','q1'],
])
