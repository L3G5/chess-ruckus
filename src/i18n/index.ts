import type {Color,Role} from '../../work/chess'
import {roleName,sideName} from '../game/options'
import {classicRu} from '../../work/ru-classic'
import {medievalRu} from '../../work/ru-medieval'
import {modernRu} from '../../work/ru-modern'
import {libraryRu} from '../../work/ru-library'
import {personalTranslations} from '../../work/russian-comedy/personal'
import {serialTranslations} from '../../work/russian-comedy/serials'
import {specialPlays,variantTranslations} from '../../work/russian-comedy/variants'
import {finaleTranslations} from '../../work/russian-comedy/finales'
import {plays,trioTranslations} from '../../work/russian-comedy/trios'
import {sceneTranslations} from '../../work/russian-comedy/stories'
import {streetTranslations} from '../../work/russian-comedy/street'
import {tieTranslations} from '../../work/russian-comedy/ties'
import {chorusTranslations} from '../../work/russian-comedy/chorus'
import {captureTranslations} from '../../work/russian-comedy/pairs'
import {uiRu} from './interface'
import {roomRu} from './rooms'

export type Locale='en'|'ru'
export const languages={en:'English',ru:'Русский'}
const preference='chess-ruckus-locale'
let locale:Locale='en'
export const russian=()=>locale==='ru'

function writeLang(lang:Locale){
  locale=lang
  document.documentElement.lang=lang
}
export function initLocale(){
  const lang=new URL(location.href).searchParams.get('lang')
  if(lang==='ru'||lang==='en'){writeLang(lang);return}
  try{
    const saved=localStorage.getItem(preference)
    if(saved==='en'||saved==='ru'){writeLang(saved);return}
  }catch{ /* Private browsing can disable storage. */ }
  writeLang(/^ru(?:-|$)/i.test(navigator.language)?'ru':'en')
}
export function changeLocale(lang:Locale){
  writeLang(lang)
  try{localStorage.setItem(preference,lang)}catch{ /* play without persistence */ }
  try{
    const url=new URL(location.href)
    if(lang==='ru'||url.searchParams.has('lang'))url.searchParams.set('lang',lang)
    history.replaceState(null,'',url.href)
  }catch{ /* file URLs in restricted browsers */ }
}
export const otherLocale=():Locale=>russian()?'en':'ru'
export const localeTitle=()=>russian()?'Switch to English':'Переключить на русский'
export const localeCode=()=>otherLocale().toUpperCase()

// Keep the source line and the cast's stable English identity in the record.
// Only the text crossing the screen boundary uses this table.
export const translations:Record<string,string>=Object.assign(Object.create(null),classicRu,medievalRu,modernRu,
  libraryRu,streetTranslations,chorusTranslations,tieTranslations,captureTranslations,sceneTranslations,serialTranslations,personalTranslations,trioTranslations,finaleTranslations,variantTranslations,uiRu,roomRu,{'Show animation list':'Показать список сцен'})
for(const {cast} of specialPlays.values()){
  const roles=cast.map(r=>roleName[r])
  translations[roles.join(' & ')]=roles.map(r=>translations[r].toLowerCase()).join(' и ')
    .replace(/^./,s=>s.toUpperCase())
}
for(const {cast} of plays.values()){
  const roles=cast.map(r=>roleName[r])
  translations[roles.join(', ')]=roles.map(r=>translations[r]).join(', ')
}
for(const role of Object.keys(roleName) as Role[]){
  const name=roleName[role]
  for(const color of ['w','b'] as Color[]){
    const label=sideName[color]+' '+name
    translations[label]=translations[sideName[color]+' '+name.toLowerCase()+' · Board A'].split(' · ')[0]
  }
}

export const ru=(text:string)=>translations[text]??text
export const t=(text:string)=>russian()?ru(text):text
export const pieceName=(side:Color,role:Role)=>t(sideName[side]+' '+roleName[role])
export const either=(english:string,russianText:string)=>russian()?russianText:english

/** The remaining assembled labels use a few bounded, repeatable formats.
 * Interpolate only application strings. Form values and links stay unchanged. */
export function labelRu(value:string):string{
  if(translations[value]!==undefined)return translations[value]
  if(!/[A-Za-z]/.test(value))return value
  if(value.includes(' · '))return value.split(' · ').map(labelRu).join(' · ')
  const end=' Tap the smaller board or press B to switch.'
  if(value.endsWith(end))return labelRu(value.slice(0,-end.length))+' '+ru(end.trim())
  let m=/^(.*) ([a-h][1-8])$/.exec(value)
  if(m&&translations[m[1]])return ru(m[1])+' '+m[2]
  m=/^(.*) on (board [AB]|your board|the partner board)$/.exec(value)
  if(m&&translations[m[1]])return ru(m[1])+' на '+(m[2]==='your board'?'вашей доске':m[2]==='the partner board'?'доске напарника':'доске '+m[2].at(-1))
  m=/^Resign as (White|Black)( on board [AB])?\?$/.exec(value)
  if(m)return 'Сдаться за '+(m[1]==='White'?'белых':'чёрных')+(m[2]?' на доске '+m[2].at(-1):'')+'?'
  m=/^Replay (\w+) to ([a-h][1-8])$/.exec(value)
  if(m)return 'Повторить ход — '+ru(m[1]).toLowerCase()+' на '+m[2]
  if(value.startsWith('Replay '))return 'Повторить '+value.slice(7)
  if(value.startsWith('Chess960 #'))return 'Шахматы 960 № '+value.slice(10)
  return value
}
export const label=(value:string)=>russian()?labelRu(value):value

/** Bind static labels once. Dynamic board and film captions have dedicated
 * render paths, so changing the locale never replaces either WebGL canvas. */
export function bindText(root:HTMLElement){
  const render:(()=>void)[]=[]
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(walk.nextNode()){
    const text=walk.currentNode as Text
    const original=text.data,trimmed=original.trim()
    if(!trimmed)continue
    const adapted=labelRu(trimmed)
    if(adapted===trimmed)continue
    const translated=original.replace(trimmed,()=>adapted)
    render.push(()=>{text.data=either(original,translated)})
  }
  for(const node of root.querySelectorAll<HTMLElement>('[aria-label],[title],[placeholder],[alt]')){
    for(const key of ['aria-label','title','placeholder','alt']){
      const original=node.getAttribute(key)
      if(!original)continue
      const adapted=labelRu(original)
      if(adapted!==original)render.push(()=>node.setAttribute(key,either(original,adapted)))
    }
  }
  return ()=>render.forEach(update=>update())
}

export function localize(root:HTMLElement){
  if(russian())bindText(root)()
}

/** Physical shortcut locations still work under a Cyrillic keyboard layout.
 * Text inputs never delegate printable keys to these shortcuts. */
export function shortcutKey(event:KeyboardEvent){
  const key=event.key.toLowerCase()
  if(/^[а-яё]$/.test(key)&&/^Key[A-Z]$/.test(event.code))return event.code.slice(-1).toLowerCase()
  if(russian()&&event.code==='Slash'&&key!=='/'&&key!=='?')return event.shiftKey?'?':'/'
  if(russian()&&event.code==='Comma')return ','
  if(russian()&&event.code==='Period')return '.'
  return key
}
