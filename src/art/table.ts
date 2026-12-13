import {courtTable} from './parquet'
import type {SetStyle} from '../game/options'
import {
  CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial,
  PlaneGeometry, SRGBColorSpace, type Texture,
} from 'three'
import { cast, type Clay, halfPi, part } from './sculpt'

export function paintTexture(width:number, height:number, paint:(ctx:CanvasRenderingContext2D)=>void) {
  const c=document.createElement('canvas')
  c.width=width
  c.height=height
  paint(c.getContext('2d')!)
  const texture=new CanvasTexture(c)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return texture
}

const chocolate = '#452335', wood='#7f3922', varnish='#9a4b28'
const glint='#ffdc78', gold='#efa72c', copper='#be6727'

function boardFrame(m:Clay) {
  // Inset wooden mouldings sitting on a dark foot, with metal inlays.
  const layer=(size:number,top:number,depth:number,color:string,r:number) =>
    m.block(color,[0,top-depth/2,0],[size,depth,size],r)
  layer(8.44,-.421,.21,chocolate,.078)
  layer(8.66,-.358,.177,wood,.051)
  layer(8.76,-.302,.119,copper,.042)
  layer(8.82,-.304,.06,gold,.028)
  layer(8.75,-.18,.152,chocolate,.052)
  layer(8.77,-.177,.112,wood,.046)
  layer(8.86,-.083,.134,wood,.064)
  layer(8.83,-.111,.062,varnish,.029)
  layer(8.84,-.074,.049,gold,.023)
  layer(8.79,.022,.133,wood,.065)
  layer(8.66,.029,.041,varnish,.019)
  layer(8.17,.034,.034,glint,.015)
  layer(8.12,.036,.044,copper,.02)
  layer(8.063,.038,.029,chocolate,.014)
  const q=4.171
  for (const x of [-q,q]) for(const z of [-q,q]) {
    m.block(wood,[x,.035,z],[.332,.043,.332],.021)
    m.block(gold,[x,.057,z],[.27,.039,.27],.017,[0,Math.PI/4,0])
    m.block(copper,[x,.076,z],[.181,.024,.181],.011,[0,Math.PI/4,0])
    m.block(glint,[x,.09,z],[.118,.031,.118],.015,[0,Math.PI/4,0])
    // Rounded brass corner straps down the vertical faces.
    for (const side of [0,1]) {
      const at:[number,number,number]=side?[x,-.205,Math.sign(z)*4.382]:[Math.sign(x)*4.382,-.205,z]
      m.block(gold,at,side?[.314,.289,.098]:[.098,.289,.314],.04)
      m.ball(copper,at,.083)
    }
  }
  for(const sign of [-1,1]) {
    for(const i of [-3,-2,-1,0,1,2,3]) {
      m.ball(gold,[i,-.243,sign*4.387],[.042,.038,.02])
      m.ball(gold,[sign*4.387,-.243,i],[.02,.038,.042])
    }
  }
}

// Painterly swirls just visible in the maple and lacquer. No large external textures.
let grain:Texture
function tilePaint() {
  if (grain) return grain
  grain=paintTexture(2048,2048,ctx=>{
    let seed=627
    const rnd=()=> ((seed=seed*16807%2147483647)-1)/2147483646
    for(let dx=0;dx<8;dx++) for(let dy=0;dy<8;dy++) {
      const light=(dx+dy)%2===0
      ctx.save()
      ctx.translate(dx*256,dy*256)
      ctx.beginPath()
      ctx.rect(0,0,256,256)
      ctx.clip()
      const grad=ctx.createLinearGradient(0,0,80,256)
      grad.addColorStop(0,light?'#ffe4b0':'#489ca7')
      grad.addColorStop(.55,light?'#ffdeab':'#358d9b')
      grad.addColorStop(1,light?'#f5c989':'#317c8a')
      ctx.fillStyle=grad
      ctx.fillRect(0,0,256,256)
      for(let i=0;i<66;i++) {
        const y=rnd()*276-10,v=rnd()*32-16,a=rnd()*38
        ctx.beginPath()
        ctx.moveTo(0,y)
        ctx.bezierCurveTo(76,y+v,179,y-v,256,y+v)
        ctx.bezierCurveTo(159,y-v+a*.13,146,y+v,0,y+1)
        ctx.fillStyle=rnd()>.5?'#fff8b411':'#51232109'
        ctx.fill()
      }
      ctx.lineWidth=2
      ctx.strokeStyle='#5026344a'
      ctx.strokeRect(0,0,256,256)
      ctx.fillStyle='#ffffec43'
      ctx.fillRect(1,1,254,3)
      ctx.fillRect(1,1,2,254)
      ctx.fillStyle='#30194022'
      ctx.fillRect(2,252,254,4)
      ctx.fillRect(253,1,3,255)
      ctx.restore()
    }
    const shadow=ctx.createLinearGradient(0,0,0,2048)
    shadow.addColorStop(0,'#28113918')
    shadow.addColorStop(.25,'#fff00000')
    shadow.addColorStop(.78,'#fff80000')
    shadow.addColorStop(1,'#47151109')
    ctx.fillStyle=shadow
    ctx.fillRect(0,0,2048,2048)
    ctx.strokeStyle='#2d122354'
    ctx.lineWidth=12
    ctx.strokeRect(0,0,2048,2048)
  })
  return grain
}

export const boardY=.048

const labelTextures=new Map<string,Texture>()
function letters(str:string,court:boolean) {
  const key=str+court
  if(!labelTextures.has(key)) labelTextures.set(key,paintTexture(2048,84,ctx=>{
    ctx.font=court?'bold 57px Georgia, serif':'900 58px "Nunito Variable", sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    for(let i=0; i<8; i++) {
      ctx.fillStyle=court?'#221613':'#733017'
      ctx.fillText(str[i],(i+.5)*256,43)
      ctx.fillStyle=court?'#ecd091':'#ffe5ac'
      ctx.fillText(str[i],(i+.5)*256,39)
    }
  }))
  return labelTextures.get(key)!
}

export class Table {
  readonly root=new Group()
  readonly frame:Mesh
  readonly labels=new Group()
  private strips:Mesh[]=[]
  private flipped=false
  private lid:Mesh<PlaneGeometry | import("three").BufferGeometry,MeshPhongMaterial>
  private court:boolean

  constructor(style:SetStyle) {
    this.court=style!=='festival'
    if(this.court) {
      const {board,frame,inlay}=courtTable()
      this.frame=frame
      this.root.add(frame,inlay)
      this.lid=board
    } else {
      this.lid=new Mesh(new PlaneGeometry(8,8),new MeshPhongMaterial({map:tilePaint(),shininess:18,specular:0x13101b}))
      this.frame=part(cast('table',boardFrame),undefined,false)
      this.root.add(this.frame)
    }
    this.lid.rotation.x=-halfPi
    this.lid.position.y=boardY-.001
    this.lid.receiveShadow=true
    this.root.add(this.lid,this.labels)
    for(let i=0;i<4;i++) {
      const strip=new Mesh(new PlaneGeometry(8,.328),new MeshBasicMaterial({ transparent:true,
        map:letters(i%2?'12345678':'ABCDEFGH',this.court),side:DoubleSide,depthWrite:false }))
      strip.rotation.set(-halfPi,(i%2)*halfPi,0,'YXZ')
      const c=i<2 ? 4.2 : -4.2
      strip.position.set(i%2? c:0,.044,i%2 ? 0:c)
      this.strips.push(strip)
      this.labels.add(strip)
    }
  }
  flip(flipped:boolean) {
    if(this.flipped===flipped) return
    this.flipped=flipped
    this.labels.rotation.y=flipped? Math.PI:0
    this.strips.forEach((s,i)=>{
      const mat=s.material as MeshBasicMaterial
      mat.map=letters(i%2?(flipped?'87654321':'12345678'):(flipped?'HGFEDCBA':'ABCDEFGH'),this.court)
    })
  }
  dispose() {
    this.lid.material.dispose()
    this.lid.geometry.dispose()
    this.strips.forEach(s=>{s.geometry.dispose(); (s.material as MeshBasicMaterial).dispose()})
  }
}

let shadeTexture:Texture
let shadowMaterial:MeshBasicMaterial
const shadeGeometry = new PlaneGeometry(1.45,1.35)
export function footShadow() {
  if(!shadeTexture) {
    shadeTexture=paintTexture(128,128,ctx=>{
      const g=ctx.createRadialGradient(64,64,24,64,64,64)
      g.addColorStop(0,'rgba(34, 10, 42, .75)')
      g.addColorStop(.2,'rgba(34, 10, 40, .50)')
      g.addColorStop(.35,'rgba(35, 10, 33, .25)')
      g.addColorStop(.6,'rgba(56, 15, 48, .11)')
      g.addColorStop(1,'rgba(26, 4, 32, 0)')
      ctx.fillStyle=g
      ctx.fillRect(0,0,128,128)
    })
    shadowMaterial = new MeshBasicMaterial({map:shadeTexture, depthWrite:false, transparent:true})
  }
  const shade=new Mesh(shadeGeometry,shadowMaterial)
  shade.rotation.x=-halfPi
  return shade
}
