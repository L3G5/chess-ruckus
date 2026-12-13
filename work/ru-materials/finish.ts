import { type BufferGeometry, Color, MeshPhongMaterial, Uint8BufferAttribute } from 'three'
import { Clay, part } from '../../src/art/sculpt'
import type { Fit } from '../wardrobe/cut'

// The warm desk lamp and the gallery window stay at the edges of the backdrop
// as the player orbits. Match them in view space without relighting the board.
const windowLight=(modern:boolean)=>modern?new Color(.33,.69,1):new Color(.65,.75,1)
const ambient=`
  vec3 eye=normalize(vViewPosition);
  float grazing=1.-clamp(dot(normal,eye),0.,1.);
  float rim=grazing*grazing;
  float key=smoothstep(-.24,1.,dot(normal,vec3(-.82,.41,.40)));
  float window=smoothstep(.22,1.,dot(normal,vec3(.89,.41,.17)));
`

function skin(modern:boolean) {
  const mat=new MeshPhongMaterial({ vertexColors:true, specular:0x221d19, shininess:32 })
  mat.customProgramCacheKey=()=> 'portrait'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bounce={value:windowLight(modern)}
    shader.fragmentShader='uniform vec3 bounce;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', ambient+`
      outgoingLight*=vec3(.86,.91,.95);
      outgoingLight+=diffuseColor.rgb*(vec3(.36,.33,.24)*key + vec3(.08,.11,.17)*window);
      outgoingLight+=rim*(vec3(.106,.052,.029)*key+bounce*.15*window);
      #include <opaque_fragment>
    `)
  }
  return mat
}
export const complexion={medieval:skin(false),modern:skin(true)}

function clothing(modern:boolean) {
  const mat=new MeshPhongMaterial({vertexColors:true, specular:0x827867, shininess:45})
  mat.customProgramCacheKey=()=> 'tailoring'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bounce={value:windowLight(modern)}
    shader.vertexShader='attribute vec2 weave; varying vec2 cloth; varying vec3 localPos;\n'+shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n cloth=weave; localPos=position;')
    shader.fragmentShader='uniform vec3 bounce; varying vec2 cloth; varying vec3 localPos;\n'+shader.fragmentShader
      .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
        material.specularStrength *= .024+cloth.x*.72;
      `)
      .replace('#include <opaque_fragment>', ambient+`
        float metal=cloth.x;
        vec3 refl=reflect(-eye,normal);
        float high=smoothstep(.64,.97,dot(refl,normalize(vec3(-.72,.66,.62))));
        float strip=smoothstep(.72,.99,dot(refl,normalize(vec3(.88,.32,-.2))));
        vec3 lacquer=diffuseColor.rgb*.83+.12;
        outgoingLight*=(.92-.28*metal)*(1.-.24*rim);
        outgoingLight+=diffuseColor.rgb*(vec3(.29,.24,.18)*key+vec3(.05,.09,.16)*window);
        outgoingLight+=metal*lacquer*(bounce*strip*.88+vec3(.88,.70,.50)*high+.14*smoothstep(.24,.79,refl.y));
        outgoingLight+=rim*(.15+.23*metal)*(bounce*window + vec3(.72,.59,.39)*key);
        // Attach the weave to the moving sleeve. Fade it below a pixel and
        // skip the thread detail altogether at normal playing distance.
        vec3 yarn=localPos*vec3(317.,417.,345.);
        float detail=1.-smoothstep(.6,1.86,length(fwidth(yarn)));
        outgoingLight*=cloth.y;
        if (detail>0.) {
          vec3 p=fract(floor(yarn)*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          float fleck=fract((p.x+p.y)*p.z)-.5;
          float twill=sin(dot(yarn,vec3(1.86,1.51,-.83)));
          outgoingLight*=1.+detail*(.175*fleck+.043*twill*(1.-metal));
        }
        #include <opaque_fragment>
      `)
  }
  return mat
}
const coat={medieval:clothing(false),modern:clothing(true)}

type Layer='hat'|'torso'|'upper'|'lower'
const molds=new Map<string,BufferGeometry>()
const shadow=(x:number)=>Math.exp(-x*x)

// Keep each stamped swatch's finish when batching the costume into a single draw.
class Tailoring extends Clay {
  private sheen:number[]=[]
  constructor(private f:Fit,private layer:Layer){super()}
  override stamp(...args:Parameters<Clay['stamp']>){
    const [g,color]=args,{c,guard}=this.f
    const metal=color===c.gold||color===c.shine ? 1 : color===c.trim||color===c.gem ? .68 :
      color===c.armor||color===c.steel ? (guard ? .8 : .44) : color===c.pearl ? .5 : 0
    for(let i=0;i<g.attributes.position.count;i++)this.sheen.push(metal)
    return super.stamp(...args)
  }
  override geometry(){
    const g=super.geometry(), pos=g.attributes.position
    // Two bytes per vertex, shared by all actors in the same costume.
    // The second channel bakes soft contact shadows in each part's own frame.
    const pattern=new Uint8BufferAttribute(pos.count*2,2,true)
    const {shoulder,reach}=this.f
    for(let i=0;i<pos.count;i++) {
      const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
      let shade=1
      if(this.layer==='torso') {
        const collar=shadow(x/.153)*shadow((y-shoulder-.128)/.121)*shadow((z-.07)/.196)
        const joint=shadow((x-reach)/.084)*shadow((y-shoulder+.022)/.115)*shadow(z/.113)
        shade=1-.61*collar-.34*joint-.35*shadow((y-.17)/.047)
      } else if(this.layer==='upper') {
        shade=1-.30*shadow((y-.222)/.056)-.2*shadow((y+.045)/.04)
      } else if(this.layer==='lower') {
        shade=1-.31*shadow(y/.045)-.33*shadow((y-.143)/.022)-.33*shadow((y-.224)/.017)
      } else {
        shade=1-.31*shadow((y-.08)/.034)
      }
      pattern.setXY(i,this.sheen[i],Math.max(.22,shade))
    }
    g.setAttribute('weave',pattern)
    return g
  }
}

export function garment(f:Fit,key:string,layer:Layer,build:(m:Clay)=>void) {
  let g=molds.get(key)
  if(!g) {
    const model=new Tailoring(f,layer)
    build(model)
    g=model.geometry()
    molds.set(key,g)
  }
  return part(g,f.modern?coat.modern:coat.medieval)
}
