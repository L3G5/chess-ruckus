import type { Role } from '../choreography'

export type Aside = readonly [ru:string,en:string]
export type Business = readonly [anyCast:Aside,court:Aside,medieval:Aside,modern:Aside]
export type Index = 0|1|2|3|4|5|6|7|8|9|10|11
export type Book<R extends Role> = Record<`${R}${Index}`,Business>
