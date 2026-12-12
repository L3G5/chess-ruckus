import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, up } from '../ru-props/helpers'
import type { Build } from './index'

export const strap:Build=root=>{
  const grip=assembly(root,'Tram handle')
  make(grip,m=>{
    m.tube(amber,[[-.086,0,0],[-.121,.019,0],[-.091,.096,0],[-.036,.183,0],
      [0,.199,0],[.036,.183,0],[.091,.096,0],[.121,.019,0],[.086,0,0]],.021,8,22,false)
    m.block('#e77d23',[0,0,0],[.206,.047,.042],.023)
    m.block('#ffce33',[0,0,.01],[.213,.041,.042],.02)
    m.block(coal,[0,.212,0],[.098,.064,.064],.013)
    m.ball(gold,[0,.209,.032],.014)
  })
  const belt=make(root,m=>{
    m.block('#70332e',[0,.5,0],[.067,1,.024],.009)
    for(const s of sides)m.block('#d98c57',[s*.022,.5,.013],[.006,.976,.005],.002)
  })
  belt.name='Leather strap'
  const pin=new Vector3()
  return (t,_a,b)=>{
    const sway=.315*accent(t,.103,.243,.449)-.326*accent(t,.455,.602,.886)
      +.157*accent(t,1.088,1.219,1.48)-.237*accent(t,2.159,2.368,2.684)
    grip.position.copy(b.inside)
    grip.position.x+=.041
    grip.position.z+=.042
    grip.rotation.z=sway-.135*beat(t,.94,1.17,1.913,2.567)
    belt.position.set(0,.224,0).applyQuaternion(grip.quaternion).add(grip.position)
    // The strap disappears above the frame. Its top stays fixed as the
    // passenger is squashed from side to side.
    pin.set(1.066,2.17,.017).sub(belt.position)
    belt.scale.y=pin.length()
    belt.quaternion.setFromUnitVectors(up,pin.normalize())
  }
}

export const egg:Build=root=>{
  const cup=assembly(root,'Egg cup')
  const blue='#0e62bf'
  make(cup,m=>{
    m.lathe(blue,[[0,-.008],[.094,-.008],[.096,.006],[.079,.017],[.038,.027],[.031,.068],
      [.079,.085],[.109,.123],[.112,.158],[.097,.158],[.088,.123],[0,.097]])
    m.ring(gold,[0,.153,0],.11,.01)
    m.ring(ivory,[0,.006,0],.093,.006)
    for(let i=0;i<11;i++){
      const a=tau*i/11
      m.ball(ivory,[.105*Math.sin(a),.12,.105*Math.cos(a)],.012)
    }
  })
  const shell=make(cup,m=>{
    m.lathe('#fffef6',[[0,-.038],[.051,-.028],[.086,0],[.102,.028],[.109,.079],
      [.101,.134],[.078,.184],[.055,.209],[.027,.225],[0,.228]])
  },'matte')
  shell.name='Soft boiled'
  shell.position.y=.117
  return (t,_a,b)=>{
    const shock=accent(t,1.138,1.313,1.609)
    const tap=accent(t,3.31,3.361,3.474)+accent(t,3.526,3.571,3.69)
    cup.position.copy(b.outside)
    cup.position.x-=.013
    cup.position.y+=.027
    cup.position.z+=b.style==='festival'?.078:.035
    cup.rotation.z=.023+.12*shock
    shell.rotation.z=.163*tap-.116*shock+.064*wave(t-3.33,6)*beat(t,3.322,3.349,3.571,3.879)
    shell.position.y=.117+.034*shock
  }
}

export const fork:Build=root=>{
  const rod=assembly(root,'Tuning fork')
  const steel='#5296cf',glint='#e3faff'
  make(rod,m=>{
    m.drum('#4e2147',[0,.006,0],.027,.031,.201)
    for(const s of sides)m.drum(gold,[0,.011+s*.085,0],.033,.033,.029)
    m.ball(steel,[0,-.104,0],.032)
    m.tube(steel,[[-.076,.19,0],[-.072,.141,0],[-.051,.111,0],[0,.096,0],
      [.051,.111,0],[.072,.141,0],[.076,.19,0]],.021,8,12,false)
    m.tube(glint,[[-.076,.185,.019],[-.054,.115,.019],[0,.096,.02],[.054,.115,.019],[.076,.185,.019]],.005)
  })
  const prongs=sides.map(s=>{
    const tine=make(rod,m=>{
      m.block(steel,[0,.128,0],[.044,.286,.035],.011)
      m.block(glint,[-.008,.129,.017],[.014,.275,.005],.002)
    })
    tine.name=s<0?'Bass':'Tenor'
    tine.position.set(.076*s,.18,0)
    return {s,tine}
  })
  return (t,a)=>{
    const strike=accent(t,.225,.257,.738)+.717*accent(t,2.214,2.267,2.621)
    const soprano=beat(t,4.155,4.455,4.731,4.99)
    rod.position.copy(a.inside)
    rod.position.z+=.029
    rod.rotation.set(-.021,.037,-.088-.153*strike+.101*soprano)
    // A sympathetically vibrating fork bends outwards at the high note.
    const bend=.118*strike*wave(t,8)+soprano*(.267+.084*wave(t,11))
    for(const {s,tine} of prongs)tine.rotation.z=-s*bend
  }
}

export const parcel:Build=root=>{
  const box=assembly(root,'Parcel')
  make(box,m=>{
    const paper='#dc8036',string='#aa182c',blue='#204069'
    m.block(paper,[0,0,0],[.446,.281,.225],.02)
    m.block('#f09d47',[0,.053,.002],[.448,.156,.222],.008)
    m.block(string,[0,.004,.001],[.451,.022,.234],.007)
    m.block(string,[.088,0,0],[.023,.29,.234],.008)
    m.block(ivory,[.088,0,.118],[.006,.281,.004],.002)
    m.block(ivory,[0,.004,.118],[.439,.006,.004],.002)
    for(const s of sides){
      m.tube(string,[[.088,.146,.019],[.088+s*.049,.187,.019],[.088+s*.092,.186,.028],
        [.088+s*.067,.157,.031],[.088,.146,.019]],.009,6,13,false)
      m.tube(string,[[.088,.149,.016],[.088+s*.047,.146,.053],[.088+s*.071,.144,.097]],.007,6,5)
    }
    m.ball(cherry,[.088,.149,.023],.021)
    // Two distinct targets for the address and the reluctant signature.
    m.block(ivory,[-.067,0,.122],[.216,.204,.008],.007)
    for(const s of sides){
      m.block(blue,[-.074,.049+s*.017,.127],[s===1?.158:.109,.012,.004],.002)
    }
    m.block('#c6a587',[-.067,-.071,.127],[.176,.006,.002],.001)
    m.tube(blue,[[-.147,-.056,.131],[-.106,-.019,.131],[-.114,-.072,.131],
      [-.064,-.029,.131],[-.054,-.052,.131],[-.021,-.039,.131],[.014,-.044,.131]],.007)
    m.block(ivory,[.159,.074,.116],[.072,.087,.008],.005,[0,0,-.104])
    m.block(teal,[.159,.074,.122],[.058,.074,.006],.003,[0,0,-.104])
    m.ball(ivory,[.16,.087,.126],.011)
    m.drum(ivory,[.16,.067,.126],.007,.014,.021,flat,10)
    m.block(ivory,[.16,.054,.126],[.037,.009,.005],.003)
    m.ring(blue,[.177,.035,.134],.03,.004,flat,15)
  },'matte')
  return (t,_a,b)=>{
    const heave=accent(t,.093,.31,.556)
    const toe=ramp(t,4.111,4.335)
    const compare=beat(t,4.477,4.571,4.688,4.895)
    box.position.copy(b.middle)
    box.position.y=Math.max(.177,box.position.y+.023)
    box.position.z+=b.style==='festival'?.125:.057
    box.rotation.set(-.264+.212*toe,-.072+.088*compare,.09*heave-.073*compare)
  }
}

export const homework:Build=root=>{
  const book=assembly(root,'Exercise book')
  make(book,m=>{
    m.block('#137a7a',[0,0,-.029],[.274,.325,.034],.014)
    m.block('#f0c480',[0,0,-.012],[.262,.309,.029],.007)
    m.block('#fffce6',[0,0,.002],[.262,.309,.014],.005)
    m.block('#409e85',[-.122,0,.006],[.033,.322,.027],.011)
    for(let i=0;i<5;i++)m.ring(coal,[-.119,.115-i*.057,0],.031,.006,[1.57,0,0],12)
    for(let i=0;i<6;i++)m.block('#91bfd7',[.011,.104-i*.043,.01],[.213,.006,.003],.001)
    m.block('#e85566',[-.066,0,.011],[.006,.299,.003],.001)
    for(let i=0;i<4;i++)m.block('#4d6498',[-.023+.017*(i%2),.118-i*.043,.014],[.052+.031*(i%2),.009,.004],.001)
  },'matte')
  const check=make(book,m=>{
    m.tube('#d90722',[[.007,-.031,.018],[.047,-.071,.018],[.101,.047,.018]],.011,6,8)
  })
  check.name='Good mark'
  const pencil=make(root,m=>{
    m.drum('#ff2739',[0,.194,0],.022,.023,.291,flat,6)
    m.drum('#ffcb8f',[0,.034,0],.023,.006,.043,flat,6)
    m.drum('#991332',[0,.009,0],.009,.001,.018)
    m.drum(gold,[0,.338,0],.024,.024,.043,flat,14)
    m.drum('#fc8590',[0,.375,0],.023,.023,.036,flat,14)
    m.block('#ac1131',[0,.194,.02],[.009,.278,.004],.002)
  })
  pencil.name='Red pencil'
  const direction=new Vector3(),touch=new Vector3(),tip=new Vector3(),hand=new Vector3()
  return (t,_a,b)=>{
    const write=beat(t,.057,.271,.471,.718)
    const rap=accent(t,3.042,3.21,3.407)
    const point=beat(t,1.877,2.27,2.705,2.989)+beat(t,4.064,4.311,4.817,5.19)
    book.position.copy(b.outside)
    book.position.y+=.022
    book.position.z+=.102
    book.rotation.set(-.491-.699*(write+rap),-.219,.154)
    const tick=ramp(t,.312,.446)
    reveal(check,tick)
    touch.set(.007+.094*tick,-.031-.037*accent(t,.311,.366,.43)+.078*ramp(t,.352,.445),.019)
      .applyQuaternion(book.quaternion).add(book.position)
    hand.copy(b.inside)
    hand.z+=.043+(b.style==='festival'?.037*write:0)
    tip.set(-.157-.033*point,-.154+.252*point,.023).add(hand).lerp(touch,write+rap)
    pencil.position.copy(tip)
    direction.subVectors(hand,tip)
    pencil.quaternion.setFromUnitVectors(up,direction.normalize())
  }
}
