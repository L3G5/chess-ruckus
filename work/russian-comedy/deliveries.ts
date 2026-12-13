import type { Role } from '../chess'
import { courierTitles } from '../ru-couriers/titles'

export type Guest=Exclude<Role,'k'>
export type Delivery=keyof typeof courierTitles|'deliver'
export type DeliveryCue={key:Delivery,row?:number}
export const arrivals={p:'arrivalP',n:'arrivalN',b:'arrivalB',r:'arrivalR',q:'arrivalQ'} as const
export const checks={p:'entryCheckP',n:'entryCheckN',b:'entryCheckB',r:'entryCheckR',q:'entryCheckQ'} as const
export const secondVisit={
  deliver:'deliverAgain',arrivalP:'repeatP',arrivalN:'repeatN',arrivalB:'repeatB',arrivalR:'repeatR',arrivalQ:'repeatQ',
} as const
const firstVisit=Object.fromEntries(Object.entries(secondVisit).map(([a,b])=>[b,a])) as
  Record<typeof secondVisit[keyof typeof secondVisit],keyof typeof secondVisit>

export function isDelivery(key?:string):key is Delivery{
  return !!key&&(key==='deliver'||Object.hasOwn(courierTitles,key))
}
export function nextVisit(key?:string){
  if(key&&Object.hasOwn(secondVisit,key))return secondVisit[key as keyof typeof secondVisit]
}
export function previousVisit(key?:string){
  if(key&&Object.hasOwn(firstVisit,key))return firstVisit[key as keyof typeof firstVisit]
}
