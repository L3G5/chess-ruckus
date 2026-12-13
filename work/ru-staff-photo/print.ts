import {ExtrudeGeometry,Shape} from 'three'
import type {Clay} from '../../src/art/sculpt'
import {sides} from '../props/frame'

const white='#fff4da',black='#281836',gold='#ffbd18',edge='#703135'

// The lower white margin is the handle. The portrait is raised colour
// on a little card. Its two sitters come only from the chess colours.
export function picture(m:Clay,dark:boolean){
  const queen=dark?black:white,pawn=dark?white:black
  m.block('#fffaf2',[0,.327,0],[.615,.723,.026],.012)
  m.block('#14243e',[0,.367,.013],[.558,.566,.006],.003)
  m.block('#149eae',[0,.367,.017],[.545,.553,.005],.002)
  m.ball('#24d7c6',[-.074,.369,.019],[.193,.264,.003])
  // The queen shuts both eyes at precisely the wrong moment. There's
  // just room for the band and bottom half of her crown in the frame.
  const oval=(color:string,x:number,y:number,z:number,w:number,h:number)=>{
    m.ball(color,[x,y,z],[w,h,.005],[0,0,.116],0)
  }
  oval('#6b2149',-.061,.2,.023,.18,.092)
  oval('#eb3677',-.061,.207,.028,.167,.084)
  oval(gold,-.061,.223,.032,.088,.049)
  oval(queen,-.06,.385,.037,.167,.165)
  const ink=dark?white:black
  for(const s of sides){
    const x=-.065+s*.078,y=.401+s*.009
    m.tube(ink,[[x-.047,y,.047],[x-.009,y-.023,.047],[x+.04,y-.002,.047]],.014)
    m.tube(ink,[[x+s*.033,y-.011,.047],[x+s*.054,y+.013,.047]],.01)
    oval('#f96669',x+.051*s,y-.053,.046,.023,.017)
  }
  oval('#ff314a',-.077,.314,.046,.034,.021)
  oval('#ff314a',-.054,.321,.046,.027,.022)
  oval('#ff314a',-.061,.301,.047,.032,.024)
  m.tube('#941131',[[-.083,.311,.053],[-.058,.313,.053],[-.039,.317,.053]],.006)
  const top=new Shape()
  top.moveTo(-.208,.465)
  top.lineTo(-.264,.641)
  top.lineTo(-.237,.641)
  top.lineTo(-.162,.565)
  top.lineTo(-.108,.641)
  top.lineTo(-.069,.641)
  top.lineTo(-.004,.577)
  top.lineTo(.052,.641)
  top.lineTo(.091,.641)
  top.lineTo(.062,.504)
  top.closePath()
  const tiara=new ExtrudeGeometry(top,{depth:.011,bevelEnabled:false})
  m.stamp(tiara,gold,[0,0,.047])
  tiara.dispose()
  m.block(edge,[-.073,.492,.057],[.27,.022,.008],.004,[0,0,.138])
  m.block('#fff089',[-.075,.515,.057],[.268,.026,.008],.003,[0,0,.138])
  m.block('#f12646',[-.08,.538,.068],[.064,.064,.013],.006,[0,0,.919])
  oval('#fff4dc',-.091,.555,.076,.011,.008)
  // Somebody has squeezed into the lower corner.
  oval(queen,.156,.137,.047,.106,.038)
  oval(pawn,.156,.135,.052,.1,.032)
  oval(queen,.154,.236,.057,.117,.117)
  oval(pawn,.154,.236,.064,.107,.107)
  for(const s of sides)oval(queen,.138+s*.042,.253,.072,.018,.025)
  m.tube(queen,[[.084,.211,.072],[.137,.179,.072],[.196,.211,.072]],.013)
}
