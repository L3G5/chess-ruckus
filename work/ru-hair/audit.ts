import assert from 'node:assert/strict'
import type { Mesh } from 'three'
import { appearance } from '../../src/art/player'
import { createPosition, type Piece, type Role } from '../chess'
import { portrait } from '../portraits'
import { hairstyle } from '../portraits/hair'
import { likeness } from '../portraits/likeness'
import { Surface, type Sample } from '../portraits/surface'

// Record each cross section while the normal portrait builder lays it out.
class Sections extends Surface {
  readonly layers:Sample[][][]=[]
  override patch(...args:Parameters<Surface['patch']>) {
    const [columns,rows,sample,reverse,wrap]=args
    const rings:Sample[][]=[]
    this.layers.push(rings)
    super.patch(columns,rows,(u,v,i,j)=>{
      if(i===0)rings.push([])
      const point=sample(u,v,i,j)
      rings[j].push(point)
      return point
    },reverse,wrap)
  }
}

function aspect(ring:Sample[]) {
  const spans=Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/12
    const axis=ring.map(([x,,z])=>x*Math.cos(a)+z*Math.sin(a))
    return Math.max(...axis)-Math.min(...axis)
  })
  return Math.max(...spans)/Math.min(...spans)
}

const cast=[createPosition('bughouse'),createPosition('bughouse',518,'B')]
  .flatMap(b=>b.board.filter((p):p is Piece=>!!p))
for(const era of ['medieval','modern'] as const) {
  let count=0,long=0,triangles=0,maxRadius=0,minClearance=Infinity
  const ratios:number[]=[]
  for(const piece of cast) {
    const roles:Role[]=piece.role==='p'?['p','b','n','r','q']:[piece.role]
    for(const role of roles) {
      const person=appearance({...piece,role,promoted:piece.role!==role},era)
      const head=portrait(person), h=likeness(person)
      const parts=head.root.children as Mesh[]
      assert.equal(parts.length,2)
      count++
      head.express('shock',.22)
      const cost=parts.reduce((n,p)=>n+p.geometry.index!.count/3,0)
      assert.ok(cost<=7000)
      triangles=Math.max(triangles,cost)
      for(const p of parts)for(const attr of ['position','normal','color']){
        assert.ok(p.geometry.attributes[attr].array.every(Number.isFinite))
      }
      head.dispose?.()
      if(!h.f||h.bun)continue
      long++
      const sections=new Sections()
      hairstyle(sections,h)
      for(const rings of sections.layers.slice(1)){
        if(h.crown&&!person.piece.promoted)ratios.push(aspect(rings[Math.floor(rings.length*.55)]))
        for(const ring of rings)for(const [x,y,z] of ring) {
          if(h.hat&&y>=78) {
            const radius=h.crown?Math.hypot(x/173,z/187):Math.hypot(x/149,z/160)
            maxRadius=Math.max(maxRadius,radius)
          }
          if(Math.abs(y)<38)minClearance=Math.min(minClearance,Math.abs(x)-h.eyeX-h.eyeW)
        }
      }
    }
  }
  assert.equal(count,192)
  assert.ok(maxRadius<1 && minClearance>0)
  const sectionRatio=ratios.length?[Math.min(...ratios),Math.max(...ratios)]:undefined
  console.log(era,{count,long,triangles,maxRadius,minClearance,sectionRatio})
}
