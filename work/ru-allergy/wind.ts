import {Group,Matrix4} from 'three'
import {arc,beat,ramp} from '../choreography/motion'
import {make,type Builder} from '../props/frame'

// Paint a curl and two slipstreams in the plane behind the flower.
// The first one unfurls under the Queen and the others catch up as
// her base leaves the board. No particles to pool, expire or rewind.
export const wind:Builder=root=>{
  const gust=new Group()
  root.add(gust)
  gust.matrixAutoUpdate=false
  const front=make(gust,m=>{
    m.tube('#00a4f3',[[0,0,0],[0,-.044,.215],[0,-.012,.51],[0,.15,.693],
      [0,.31,.61],[0,.287,.465],[0,.2,.493]],.039,8,23)
    m.tube('#f0ffff',[[.011,.009,0],[.011,-.035,.215],[.011,-.003,.51],[.011,.159,.693],
      [.011,.319,.61],[.011,.296,.465],[.011,.209,.493]],.031,8,23)
  },'matte')
  const back=make(gust,m=>{
    m.tube('#eaffff',[[0,.014,0],[0,-.027,.249],[0,-.016,.54],[0,.084,.71]],.031,8,12)
    m.tube('#70dfff',[[0,-.09,.19],[0,-.117,.449],[0,-.088,.602]],.022)
  },'matte')
  front.name='Gust curl'
  back.name='Gust trails'
  front.castShadow=back.castShadow=false
  const frame=new Matrix4()
  return (c,actor)=>{
    const {t,s}=c
    const start=ramp(t,.504,.555),rise=ramp(t,.54,.599)
    const swell=beat(t,.504,.546,.556,.595)
    gust.visible=swell>.002
    frame.makeRotationY(actor.root.rotation.y).setPosition(c.foot.x,c.floor,c.foot.z)
    gust.matrix.copy(c.root.matrix).invert().multiply(frame)
    gust.matrixWorldNeedsUpdate=true
    front.scale.set(s*swell,swell*(1+.262*rise),start*(.848-.527*rise))
    front.position.set(-s*.215,.506+.622*rise,.505+.182*rise)
    front.rotation.x=-.654*rise
    const trail=beat(t,.515,.541,.558,.581)
    back.visible=trail>.002
    back.scale.set(trail,trail,trail)
    back.position.set(-s*.112,.376+.364*rise,.414+.068*arc(t,.541,.593))
    back.rotation.x=-.88*rise
  }
}
