import {testMoves} from './move-browser.mjs'

await testMoves('radio',[
  ['nxb','medieval','ru',42,'1',.55,true],
  ['bxb','modern','ru',42,'.5',.436,true],
  ['bxr','court','en',43,'1.5',.608,true],
  ['qxq','festival','en',42,'.25',.67],
  ['rxr','court','ru',42,'1',.594],
  ['pxn','modern','en',42,'.5',.5,true],
],[
  ['примерка нимб','nxb'],['слон сплетни','bxb'],['bishop stethoscope','bxr'],
  ['green exit','qxq'],['инспектор уровень','rxr'],['driving lesson','pxn'],
  ['пешка за рулём','pxn'],['урок вождения','pxn'],['конь на карусели','nxr'],['слоны шепчутся','bxb'],
  ['две королевы','qxq'],['две ладьи','rxr'],['конь с шампанским','n10'],['pawn knocks on door','pxr'],
  ['пешка висит','nxp'],['ферзь и конь танцуют','qxn'],['two whispering bishops','bxb'],
  ['сплетни рупор','bxb'],['halo fitting','nxb'],['фонендоскоп','bxr'],['с него и начнём сокращения','rxr'],
])
