import { translations } from '../../src/i18n/index.ts'
import { towers } from './towers.ts'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const normalize = line => line.toLowerCase().replaceAll('ё','е').match(/[а-яa-z0-9]+/gu) ?? []
const own = new Set(Object.values(towers).flat(2).filter(line => typeof line === 'string'))
const source = Object.entries(translations).flat().filter(line => !own.has(line))
for(const cast of ['pawns','royals']) {
  const path = new URL('../ru-entracte-'+cast+'/'+cast+'.ts',import.meta.url)
  if(!existsSync(path))continue
  const companion = (await import(path))[cast]
  Object.values(companion).flat(2).forEach(x => { if(typeof x === 'string')source.push(x) })
  console.log('Compared the other cast in',cast)
}
const book = new Map()
for(const line of source){
  const words = normalize(line)
  book.set(words.join(''),line)
  const trigrams = words.slice(2).map((_,index) => words.slice(index,index+3).join(' '))
  for(const seq of trigrams)book.set(seq,line)
}
const read = ['pair\tcast\tfirst\tRU\tEN']
let phrases = 0
for(const [pair,page] of Object.entries(towers))for(const [i,[lead,a,b,c,d]] of page.entries()){
  read.push([pair,['all','court + festival','medieval','modern'][i],pair[lead],a+' / '+c,b+' / '+d].join('\t'))
  for(const line of [a,b,c,d]) {
    const words = normalize(line)
    const key = words.join('')
    assert.ok(!book.has(key),line+' matches '+book.get(key))
    for(let j=0;j<words.length-2;j++) {
      const seq = words.slice(j,j+3).join(' ')
      if(book.has(seq)&&book.get(seq)!==line) {
        console.log(line,'  |  ',book.get(seq))
        phrases++
      }
      book.set(seq,line)
    }
    book.set(key,line)
  }
}
mkdirSync(new URL('proofs/',import.meta.url),{recursive:true})
writeFileSync(new URL('proofs/table.tsv',import.meta.url),read.join('\n')+'\n')
console.log('Checked',read.length-1,'exchanges. Three-word matches to read by hand',phrases)
