import type { Mesh, Object3D } from 'three'

export function clearance(fruit:Mesh,actors:[string,Object3D][],limit?:number):{
  gap:number
  name?:string|null
  anchor?:boolean
  point?:number[]
}
export function grip(fruit:Mesh,hand:Mesh):number
