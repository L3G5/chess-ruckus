import { Group, Matrix4 } from 'three'
import { accent, beat, ramp } from '../choreography/motion'
import { face, flat, make, reveal, sides, type Props } from '../props/frame'
import type { Clay } from '../../src/art/sculpt'

const paper='#fff6d9',blue='#232048',red='#d92034',beige='#be8257'
const length=.281

function shift(m:Clay,late:boolean) {
  const y=-.144
  m.block(beige,[0,-length*.5,0],[.352,length,.009],.003)
  m.block(paper,[0,-length*.5,.003],[.348,length-.004,.008],.002)
  for(const s of sides) {
    m.block(red,[s*.155,-length*.5,.008],[.009,length-.01,.003])
    for(let i=0;i<3;i++)m.block(beige,[s*.127,y+(i-1)*.054,.008],[.03,.014,.003])
  }
  m.block(late?red:blue,[0,-.015,.008],[.349,.025,.004])
  m.block(late?red:blue,[0,-.269,.008],[.349,.017,.004])
  m.drum(late?blue:'#ffc135',[0,y,.009],.105,.105,.006,face,32)
  m.ring(late?red:blue,[0,y,.013],.098,.009,flat,32)
  const hands=late?paper:blue
  m.block(hands,[0,y+.034,.014],[.02,.083,.005],.002)
  m.block(hands,[late?-.022:.022,y-(late?.017:-.017),.014],[.07,.021,.005],.002,[0,0,.62])
  m.drum(red,[0,y,.018],.016,.016,.005,face)
}

export const payrollProps:Props={lead:root=>{
  const grip=new Group()
  grip.matrixAutoUpdate=false
  root.add(grip)
  const pivot=new Group()
  grip.add(pivot)
  const day=make(pivot,m=>shift(m,false),'matte')
  const night=make(day,m=>shift(m,true),'matte')
  day.name='Day shift'
  night.name='Night shift'
  const torso=new Matrix4()
  return (cue,actor)=>{
    const {s,t}=cue
    const size=beat(t,.493,.536,.843,.89)
    reveal(day,size)
    if(!day.visible)return
    // Gravity holds the paper upright even as the owner crumples.
    grip.matrix.copy(cue.root.matrix).invert().multiply(actor.root.matrixWorld)
    grip.matrixWorldNeedsUpdate=true
    torso.copy(grip.matrix).invert()
    pivot.position.copy(cue.palm(s)).applyMatrix4(torso)
    pivot.position.x+=s*(cue.plush?.086:cue.human?.056:.059)
    pivot.position.z+=.181*size
    pivot.position.y+=.027
    // The second shift folds flat behind the first. Its weight takes
    // the lower edge a little past vertical before it settles.
    const more=beat(t,.558,.605,.776,.846)
    const snap=accent(t,.515,.536,.566)+accent(t,.587,.605,.635)
    const droop=accent(t,.635,.703,.791)
    pivot.rotation.set(-.132-.076*snap,s*Math.PI/2,s*(.063-.148*snap+.15*droop),'YXZ')
    day.rotation.x=-.106*(1-ramp(t,.496,.534))
    night.position.set(0,-length,-.006)
    night.rotation.x=3.105*(1-more)+.136*snap*more
  }
}}
