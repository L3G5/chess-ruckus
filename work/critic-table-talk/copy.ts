import {first} from '../ru-pair-lines/first'
import {lines as high} from '../ru-quiet-court/lines'
import {lines as mid} from '../ru-quiet-house/lines'
import {lines as low} from '../ru-quiet-ranks/lines'
import {writeFileSync} from 'node:fs'
console.log('PAIRS')
const mat={...high,...mid,...low}
const store=[]
for(const [pair,rows] of Object.entries(first)){
 for(const [row,[lead,ru1,en1,ru2,en2]] of rows.entries()){
   console.log(pair,row,pair[lead],ru1,' / ',pair[1-lead],ru2)
   store.push({pair,row,lead,ru1,en1,ru2,en2})
 }
}
for(const [key,rows] of Object.entries(mat)){
 console.log(key,...rows.map(x=>x[0]+' | '))
}
writeFileSync('.cache/lines.json',JSON.stringify({store,mat},null,1))
