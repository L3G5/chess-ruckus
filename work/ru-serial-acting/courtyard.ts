import type {Group} from 'three'
import {gold,make,sides} from '../props/frame'
import {amber,assembly,cherry,coal,ivory,sky,teal,walnut} from '../ru-props/helpers'

export function kennel(root:Group){
  // The sign is readable without lettering in either language.
  const sign=make(root,m=>{
    m.block('#845346',[0,-.043,-.017],[.038,.303,.038],.008)
    m.block('#6b231b',[0,.112,0],[.231,.231,.031],.018,[0,0,.785])
    m.block(amber,[0,.112,.018],[.205,.205,.013],.011,[0,0,.785])
    m.ball(walnut,[0,.116,.033],[.076,.068,.021])
    for(const s of sides){
      m.ball(coal,[.062*s,.151,.044],[.031,.029,.017])
      m.ball(ivory,[.028*s,.126,.053],[.023,.017,.005],[0,0,s*.49])
      m.ball(coal,[.027*s,.123,.06],.01)
      m.ball(ivory,[.023*s,.082,.054],[.034,.023,.012])
    }
    m.ball(coal,[0,.093,.068],[.023,.019,.011])
    m.ball(cherry,[0,.061,.053],[.016,.025,.008])
  })
  const ball=make(root,m=>{
    m.ball('#f85b30',[0,0,0],.094)
    m.ring(ivory,[0,0,0],.093,.012,[0,.246,.18])
    m.ring(sky,[0,0,0],.091,.013)
  })
  return {sign,ball}
}

export function chicks(root:Group){
  const nest=make(root,m=>{
    m.lathe(walnut,[[0,.001],[.133,0],[.182,.058],[.164,.081],[.146,.046],[0,.014]])
    for(let i=0;i<6;i++)m.ring(i%2?'#b27745':'#d79548',[0,.014+i*.009,0],.143+i*.006,.013,[1.5,i,0],16)
    for(const s of sides)m.ball(ivory,[.044*s,.07,0],[.042,.056,.041],[0,0,-s*.27])
  },'wood')
  return {nest,...stork(root)}
}

export function stork(root:Group){
  const bird=assembly(root,'Missed delivery')
  make(bird,m=>{
    m.ball(ivory,[-.032,.012,0],[.081,.056,.057])
    m.tube(ivory,[[.019,.01,0],[.08,.064,0],[.086,.126,0]],.027)
    m.ball(ivory,[.092,.127,0],.043)
    m.drum('#e77425',[.17,.124,0],.022,.002,.115,[0,0,1.571])
    for(const s of sides){
      m.ball(coal,[.112,.142,.037*s],.009)
      m.tube('#d15c2a',[[-.042,-.009,.021*s],[-.096,-.044,.021*s],[-.158,-.051,.029*s]],.008)
    }
  })
  const wings=sides.map(s=>make(bird,m=>{
    m.ball(ivory,[-.043,.073,.046*s],[.051,.091,.027],[0,0,.414])
    for(let i=0;i<3;i++)m.ball(coal,[-.06-i*.023,.135-i*.017,.047*s],[.026,.046,.021],[0,0,.446])
  }))
  const bundle=make(bird,m=>{
    m.tube(sky,[[.207,.124,0],[.214,.068,0],[.202,.023,0]],.011)
    m.ball('#5bb5df',[.207,-.032,0],[.089,.071,.067])
    m.ball(ivory,[.209,-.021,.049],[.041,.036,.013])
    m.ball('#f6b66f',[.21,-.02,.061],[.028,.027,.011])
    for(const s of sides)m.ball(coal,[.21+.012*s,-.017,.073],.005)
  })
  return {bird,wings,bundle}
}

export function decorator(root:Group){
  const door=assembly(root,'Wet paint')
  make(door,m=>{
    m.block(walnut,[0,0,0],[.337,.293,.036],.013)
    for(let i=-2;i<=2;i++)m.block(i%2?teal:'#1b9c82',[i*.066,0,.021],[.067,.293,.021],.005)
    m.block('#67c7b8',[0,.139,.024],[.362,.028,.027],.004)
    m.ball(gold,[-.114,-.019,.045],.019)
  })
  const brush=make(root,m=>{
    m.block('#d78328',[0,0,0],[.039,.184,.035],.015)
    m.block('#26616d',[0,.108,0],[.129,.078,.047],.006)
    m.block(ivory,[0,.177,0],[.123,.071,.034],.004)
    m.block(teal,[0,.206,0],[.127,.029,.039],.003)
    m.ball(teal,[.024,.191,.022],[.022,.027,.009])
    m.block(gold,[0,.094,.026],[.117,.012,.009],.003)
  })
  const prints=[door,door,door,root].map((on,i)=>make(on,m=>{
    const color=i===3?teal:i===1?'#f89b38':'#ffe690'
    m.ball(color,[0,0,0],[.058,.055,.012])
    for(let j=-1;j<=1;j++)m.ball(color,[.044*j,.068-.013*Math.abs(j),0],
      [.018,.029,.012],[0,0,-j*.21])
    m.ball(color,[.062,.003,0],[.016,.03,.012],[0,0,-.548])
  }))
  return {door,brush,prints}
}
