import { Mesh, MeshPhongMaterial, PlaneGeometry } from 'three'
import { cast, type Clay, halfPi, part } from './sculpt'
import { finish, woodMap } from './finish'

function casework(m:Clay) {
  // Below the veneer each flat top is buried in the next layer.
  const slice=(size:number,y:number,h:number,c:string,r:number)=>
    m.block(c,[0,y-h/2,0],[size,h,size],r,undefined,y<0)
  slice(8.51,-.343,.113,'#23141c',.047)
  slice(8.68,-.297,.104,'#341c1b',.034)
  slice(8.79,-.269,.066,'#9d613a',.024)
  slice(8.77,-.23,.068,'#5e2c1b',.026)
  slice(8.732,-.145,.108,'#38211c',.017)
  slice(8.74,-.126,.064,'#7c4425',.015)
  slice(8.83,-.055,.103,'#713824',.036)
  slice(8.82,.022,.11,'#6d3b26',.048)
  slice(8.10,.035,.09,'#251614',.015)
}

function intarsia(m:Clay) {
  function ring(d:number,w:number,y:number,c:string){
    for (const sign of [-1,1]) {
      m.block(c,[d*sign,y,0],[w,.007,2*d+w],.002)
      m.block(c,[0,y,d*sign],[2*d-w,.007,w],.002)
    }
  }
  ring(4.339,.012,.024,'#dbaa5b')
  ring(4.31,.006,.024,'#bd8340')
  ring(4.08,.009,.024,'#c19857')
  ring(4.044,.015,.038,'#ffd582')
  ring(4.40,.023,-.068,'#e9bd74')
  ring(4.382,.022,-.242,'#976437')
  for(const x of [-4.197,4.197]) for(const z of [-4.197,4.197]) {
    for(let i=0;i<4;i++) {
      const a=i*halfPi
      m.ball('#c79248',[x+.061*Math.sin(a),.028,z+.061*Math.cos(a)],[.021,.004,.058],[0,a,0])
    }
    m.block('#ffe5a4',[x,.032,z],[.06,.007,.06],.003,[0,.785,0])
  }
}

function tiles() {
  const plane=new PlaneGeometry(8,8,8,8).toNonIndexed()
  const uv=plane.attributes.uv
  for(let i=0;i<64;i++) {
    const file=i%8, rank=Math.floor(i/8),dark=(file+rank)%2
    const u=.01+((file+rank*3)%8)*.093,v=(dark?.012:.515)+((rank+file*7)%8)*.031
    for(let j=0;j<6;j++) {
      const n=i*6+j
      const s=uv.getX(n)*8-file,t=uv.getY(n)*8-7+rank
      if(dark) uv.setXY(n,u+s*.281,v+t*.242)
      else uv.setXY(n,u+t*.263,v+s*.238)
    }
  }
  return plane
}

export function courtTable() {
  const mat = new MeshPhongMaterial({
    map:woodMap(),specular:0x625140,shininess:35,
  })
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float tint=step(.5,vMapUv.y);
      diffuseColor.rgb *= mix(vec3(.88,.95,1.23),vec3(.94,1.035,1.22),tint);
      diffuseColor.rgb+=vec3(.016,.012,.009);
    `)
  }
  const board=new Mesh(tiles(),mat)
  const frame=part(cast('marquetry',casework),finish('frame'),false)
  const inlay=part(cast('ornament',intarsia),finish('brass'),false)
  return {board, frame, inlay}
}
