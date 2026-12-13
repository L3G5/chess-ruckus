import type {Group} from 'three'
import {across,flat,gold,make,sides} from '../props/frame'
import {amber,ivory,teal,walnut} from '../ru-props/helpers'

// The same shop windows on the way to the next square and in the encore.
export function wallpaper(sheet:Group){
  const cloth=make(sheet,m=>{
    m.block('#e8d695',[0,0,0],[.402,1,.015],.006)
    for(let i=-3;i<=3;i++){
      const x=i*.054
      m.block(i%2?teal:'#f5824a',[x,0,.009],[i%2?.021:.042,.99,.009],.002)
      if(i%2===0){
        for(let j=-1;j<=1;j++)m.block(ivory,[x,.286*j,.017],[.029,.064,.006],.002,[0,0,.27])
      }
    }
  },'matte')
  const rolls=sides.map(s=>make(sheet,m=>{
    m.drum(teal,[0,0,0],.042,.042,.427,across)
    for(const k of sides){
      m.drum(ivory,[k*.216,0,0],.043,.043,.012,across)
      m.drum(walnut,[k*.223,0,0],.024,.024,.014,across)
    }
    for(let i=-2;i<=2;i++)m.drum(s>0?amber:ivory,[i*.081,0,0],.043,.043,.016,across)
  }))
  return {cloth,rolls}
}

export function porcelain(set:Group){
  const saucer=make(set,m=>{
    m.lathe(ivory,[[0,0],[.104,0],[.155,.035],[.151,.048],[.091,.022],[0,.021]])
    m.ring('#2248a1',[0,.042,0],.153,.008)
    m.ring(gold,[0,.031,0],.123,.005)
  })
  const cup=make(set,m=>{
    m.lathe('#f8efe3',[[0,0],[.064,0],[.079,.032],[.091,.111],[.091,.136],[.081,.136],[.071,.055],[0,.044]])
    m.ring(gold,[0,.136,0],.087,.007)
    m.ring('#264aa5',[0,.032,0],.077,.009)
    m.ring(ivory,[.111,.081,0],.038,.011,flat)
    for(let i=0;i<10;i++){
      const u=i*.628
      m.ball('#164893',[.086*Math.sin(u),.087,.086*Math.cos(u)],[.013,.024,.011],[0,u,.42])
    }
  })
  return {saucer,cup}
}

export function barbersKit(root:Group,glossy=false){
  const comb=make(root,m=>{
    m.block('#b9313c',[0,0,0],[.243,.037,.026],.01)
    m.block(gold,[-.063,-.001,.012],[.057,.015,.007],.003)
    for(let i=-5;i<=5;i++)m.block('#ec6032',[.022*i,.047,0],[.012,.083,.018],.005)
  })
  const whiskers=sides.map(s=>make(root,m=>{
    m.tube('#673119',[[s*.005,.003,0],[s*.043,.008,.012],[s*.107,-.016,.013],[s*.151,.011,0]],.022)
    m.ball('#8c4521',[s*.063,.004,.008],[.055,.033,.026],[0,0,-s*.219])
    m.ball('#492219',[s*.147,.014,0],.018)
    if(glossy)m.tube('#ffc66b',[[s*.006,.022,.009],[s*.05,.032,.022],
      [s*.111,.006,.021],[s*.149,.027,.013]],.009)
    m.ball('#efb361',[s*.143,.018,.016],.009)
  }))
  return {comb,whiskers}
}
