import {Color,BufferGeometry,ExtrudeGeometry,Float32BufferAttribute,Shape} from 'three'
import {tau,type Clay} from '../../src/art/sculpt'
import {face,flat,ink,sides} from '../props/frame'

const brass='#ffb83d',shine='#ffe699',casework='#12404a',enamel='#106870'
const leather='#542235',catchlight='#fffad6'

// Polished green enamel over brass. Two grips on the rear corners leave
// the lens, folding cloth and dish legible from either side of the stage.
export function body(m:Clay){
  m.block(casework,[0,0,0],[.404,.303,.153],.027)
  m.block(enamel,[0,.022,.031],[.415,.19,.127],.017)
  for(const i of sides){
    m.block(brass,[0,i*.131,.002],[.421,.029,.159],.011)
    m.block(ink,[i*.174,-.022,-.017],[.052,.192,.127],.018)
    m.block(leather,[i*.192,-.022,-.019],[.04,.164,.105],.017)
    m.drum(ink,[i*.152,.164,0],.043,.041,.041)
    m.drum(brass,[i*.152,.185,0],.036,.039,.017)
    m.ball('#ea3930',[i*.152,.195,0],[.028,.012,.028])
    m.drum(brass,[i*.173,.074,.095],.017,.017,.016,face)
  }
  m.block(brass,[0,.137,-.004],[.157,.105,.16],.014)
  m.block(casework,[0,.137,-.007],[.125,.082,.168],.011)
  m.block('#45749a',[0,.141,-.009],[.095,.057,.179],.007)
  m.block(ink,[0,-.026,-.074],[.251,.116,.019],.009)
  m.block('#346888',[0,-.022,-.085],[.204,.091,.012],.006)
  m.block(brass,[0,-.123,.071],[.353,.042,.111],.014)
  m.block(ink,[0,-.123,.126],[.318,.016,.012],.005)
}

// Each ridge is a folded square with its corners cut on the bias. Bake
// the two sides in contrasting reds so even a short fold casts a shadow.
export function pleats(m:Clay){
  const outer=.128,inner=.087
  const edge=[[-.7,1],[.7,1],[1,.7],[1,-.7],[.7,-1],[-.7,-1],[-1,-.7],[-1,.7]]
  for(const parity of [0,1]){
    const points:number[]=[]
    for(let i=parity;i<8;i+=2){
      const add=(a:number,z:number)=>{
        const [x,y]=edge[a%8]
        const r=(z%2?outer:inner)*(1-.011*z)
        points.push(x*r,y*r,z/8)
      }
      for(let a=0;a<8;a++){
        add(a,i);add(a,i+1);add(a+1,i+1)
        add(a,i);add(a+1,i+1);add(a+1,i)
      }
    }
    const faces=new BufferGeometry()
    faces.setAttribute('position',new Float32BufferAttribute(points,3))
    faces.computeVertexNormals()
    m.stamp(faces,parity?'#84143b':'#ff3540')
    faces.dispose()
  }
}

export const barrel=.151
export function lens(m:Clay){
  m.block(casework,[0,0,.006],[.246,.246,.031],.024)
  m.drum(brass,[0,0,.036],.137,.126,.047,face)
  m.drum(ink,[0,0,.069],.135,.135,.045,face)
  for(let i=0;i<22;i++){
    const angle=tau*i/22
    m.block(leather,[.131*Math.sin(angle),.131*Math.cos(angle),.067],[.017,.019,.031],.006,[0,0,-angle])
  }
  m.drum(brass,[0,0,.109],.154,.126,.053,face)
  m.ring(shine,[0,0,.128],.147,.011,flat)
  m.drum(ink,[0,0,.131],.132,.129,.021,face)
  m.ring('#42718a',[0,0,.14],.111,.005,flat)
  m.ball('#073557',[0,0,.127],[.106,.106,.024])
  m.ball('#1d849e',[.011,.008,.135],[.082,.087,.019])
  m.ball('#102349',[.012,.013,.14],[.067,.071,.016])
  m.ball('#aff9ff',[-.043,.043,.154],[.019,.051,.008],[0,0,-.71])
  m.ball(catchlight,[.033,-.048,.154],.011)
}

export function dish(m:Clay){
  m.drum(casework,[0,-.111,-.049],.028,.039,.209)
  m.ring(brass,[0,-.153,-.049],.028,.009)
  m.drum(casework,[0,0,-.042],.12,.055,.069,face)
  m.drum(brass,[0,0,-.012],.127,.109,.031,face)
  m.drum('#ecfafa',[0,0,.001],.114,.115,.008,face)
  m.ring('#8eadba',[0,0,.003],.095,.009,flat)
  m.ball('#ffdf76',[0,0,.029],[.064,.064,.061])
  m.ball('#fffbcc',[-.017,.017,.044],[.046,.046,.05])
}

// A single crisp shutter burst, in the plane of the reflector.
export function flare(m:Clay){
  const rays=new Shape()
  for(let i=0;i<=20;i++){
    const a=tau*i/20,r=i%2?.152:i%4?.227:.315
    const x=Math.sin(a)*r,y=Math.cos(a)*r
    if(i===0)rays.moveTo(x,y)
    else rays.lineTo(x,y)
  }
  const star=new ExtrudeGeometry(rays,{depth:.013,bevelEnabled:false})
  m.stamp(star,new Color(2.68,.882,.034))
  m.stamp(star,new Color(4.11,3.801,1.84),[0,0,.013],[.836,.836,1])
  star.dispose()
  m.ball(new Color(6,5.811,4.612),[0,0,.027],[.119,.119,.019])
}

export function bird(m:Clay){
  m.ball('#ffb503',[0,0,0],[.071,.076,.105])
  m.ball('#ffe035',[0,.069,.047],.083)
  m.ball('#ffdf38',[0,.047,-.094],[.031,.092,.044],[-.761,0,0])
  m.drum('#ff5e1f',[0,.065,.15],.005,.039,.091,face)
  m.ball('#ffe035',[0,.14,.008],[.023,.043,.024],[-.59,0,0])
  for(const s of sides){
    m.ball(ink,[.067*s,.092,.089],.018)
    m.ball('#fffdf3',[.074*s,.099,.096],.006)
    m.ball('#ff6626',[.042*s,-.064,.013],[.023,.015,.043])
  }
}

export function wing(m:Clay){
  m.ball('#f7801a',[0,0,-.046],[.027,.047,.082])
  m.ball('#ffc513',[0,.009,-.032],[.031,.033,.074])
  m.ball('#fff086',[0,.033,-.043],[.023,.016,.044],[.012,0,0])
}

// A spring under the bird stretches as it peeps out of the case.
export function spring(m:Clay){
  const path=Array.from({length:31},(_,i):[number,number,number]=>{
    const u=i/30,r=.034*Math.sin(u*Math.PI)**.38
    return [r*Math.sin(3*tau*u),.16*u,r*Math.cos(3*tau*u)]
  })
  m.tube(shine,path,.009,6,40)
}
