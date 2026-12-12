import { Group, Mesh, Vector3 } from 'three'
import type { Color, Role } from '../../work/chess'
import { cast, part, porcelain } from './sculpt'
import { colors } from './costumes'
import { finish } from './finish'
import { brass, ivory, radiusOf, worn } from './turning'

const up=new Vector3(0,1,0)
const reach=new Vector3()
const joint=new Vector3()
const wrist=new Vector3()
const start=new Vector3()

/** A pair of turned links pivots on a small brass pin. These sit completely
 * inside the piece while the classic set is at rest. The colourful set uses
 * the same motion with round sleeves under its gloves. */
export class Arm {
  private readonly upper:Mesh
  private readonly lower:Mesh
  private readonly pin:Mesh
  private readonly shoulder:number
  private readonly height:number
  constructor(shell:Group,color:Color,role:Role,private side:-1|1,private carved:boolean) {
    const tint=carved?ivory[color].body:colors[color].mantle
    const edge=carved?ivory[color].raised:colors[color].trim
    const metal=carved?worn:'#ffc25b'
    this.shoulder=carved?radiusOf(role)*.299:role==='p'?.142:.18
    this.height=carved?role==='p'?.344:role==='r'?.467:.472:role==='p'?.35:.414
    const material=carved?finish('wood'):porcelain
    const section=(distal:boolean)=>part(cast('arm'+tint+distal,m=>{
      const r=carved?.048:.071
      m.lathe(tint,[[.02,0],[r,.035],[r*1.05,.067],[r*.97,.12],[r*.89,.176],[r*.95,.202],[.02,.22]],
        undefined,undefined,12)
      m.drum(distal?metal:edge,[0,.16,0],r*1.04,r*1.02,.027,undefined,12)
      m.drum(carved?brass:edge,[0,.054,0],r*1.11,r*1.12,.012,undefined,12)
    }),material,false)
    this.upper=section(false)
    this.lower=section(true)
    this.pin=part(cast('elbow'+tint,m=>{
      m.ball(carved?metal:tint,[0,0,0],carved?.058:.069)
      m.ball(carved?brass:edge,[0,0,.041],.024)
    }),material,false)
    shell.add(this.upper,this.lower,this.pin)
  }
  pose(hand:Mesh,power:number) {
    const side=this.side
    const size=hand.scale.x
    wrist.set(0,-size*(this.carved?.05:.043),-.012).applyQuaternion(hand.quaternion).add(hand.position)
    start.set(side*this.shoulder,this.height,.035)
    const span=start.distanceTo(wrist)
    const active=hand.visible&&power>.01&&(this.carved||span>.2)
    this.upper.visible=this.lower.visible=this.pin.visible=active
    if(!active)return
    joint.lerpVectors(start,wrist,.48)
    const bend=Math.min(.17,span*.53)
    joint.x+=side*bend
    joint.y-=bend*.67
    joint.z-=bend*.18
    this.pin.position.copy(joint)
    this.pin.scale.setScalar(power)
    link(this.upper,start,joint,power)
    link(this.lower,joint,wrist,power)
  }
}

function link(mesh:Mesh,a:Vector3,b:Vector3,power:number) {
  reach.subVectors(b,a)
  mesh.position.copy(a)
  mesh.scale.set(power,reach.length()/.22,power)
  mesh.quaternion.setFromUnitVectors(up,reach.normalize())
}
