import type { Actor, Scenes } from './actor'

function cradle(a:Actor, start:number, end:number) {
  const w=a.hold(start,end), rock=a.pulse(start,end,1.89)
  a.far(w,-.111,.094+.079*rock,.197,-.916)
  a.near(w,-.105,.093-.079*rock,.197,-.916)
  a.sway(.093*rock)
  a.look(w,.073,.313)
}
function tiptoe(a:Actor, start:number) {
  const heels=a.set(start,.326)
  a.p.pitch+=.162*heels
  a.p.stretch+=.084*heels
  a.p.headPitch-=.158*heels
}
function hang(a:Actor, at:number) {
  const reach=a.set(at-.204,.204)
  const swing=a.pulse(at-.146,at+.273,4.8)
  a.both(reach,-.074,.512,.162,.052,'fist')
  a.p.lift+=.164*reach
  a.sway(.057*swing+.067*reach)
  a.p.stretch+=.049*swing
}
function tray(a:Actor, down:boolean) {
  const roof=down?1-a.set(.191,.339):a.set(.251,.485)
  const rattle=down?a.hit(.411)-a.hit(.53):a.hit(.736,.067)-a.hit(.812,.067)
  a.both(a.hold(.012,.927),-.086,.043+.448*roof+.029*rattle,.158,-1.126)
  a.look(a.hold(.121,.953),.206,.237-.61*roof)
}
function tour(a:Actor, start:number) {
  a.look(a.hold(start,start+.432),-.871,.058)
  a.near(a.hold(start,start+.421),-.055,.135,.155,-1.176)
  a.far(a.hold(start-.176,start+.067),.214,.309,.042,-.386)
  a.far(a.hold(start+.035,start+.408),.179,.425,.063,-.22)
}
function squeeze(a:Actor, from:number, pressure:number) {
  const hug=a.set(from)
  a.far(hug,-.159,.071,.197,1.142)
  a.near(hug,-.157,.152,.207,1.013)
  a.p.stretch-=.118*pressure
  a.p.headRoll+=a.s*.183*pressure
  a.p.blink=Math.max(a.p.blink,pressure)
}
export const rooks = {
  arrivalR:[
    [['count','ear','hush','peek'], a=>{
      if(a.lead) {
        const floors=a.set(.23,.14)+a.set(.38,.14)+a.set(.53,.14)
        a.near(a.hold(.057,.922),-.058,.003+.12*floors,.124,-1.094,'point')
        a.look(a.hold(.221,.94),.592,.33-.206*floors)
        a.blink(1.44)
      } else {
        a.p.stretch-=.061*(a.hit(.37,.075)+a.hit(.52,.075)+a.hit(.67,.075))
        cradle(a,1.085,1.504)
      }
    }],
    [['scold','doubt','shrug','gasp'], a=>{
      if(a.lead) {
        a.hop(.419,.13,.226)
        hang(a,1.24)
        a.blink(1.34)
      } else {
        a.hop(.205,.069,.214)
        tiptoe(a,.715)
        a.look(a.hold(.975,1.427),.14,.573)
        a.far(a.set(1.033),.131,-.056,.121,-2.271,'point')
      }
    }],
    [['offer','gaze','please','doubt'], a=>{
      if(a.lead) {
        tray(a,false)
        a.look(a.set(1.243),.48,.272)
      } else {
        a.look(a.hold(.221,1.076),.556,.244-.752*a.set(.364,.364))
        a.far(a.set(.981),.114,.309-.239*a.set(1.121,.194),.09,-1.339)
      }
    }],
    [['hunt','grin','star','shield'], a=>{
      if(a.lead) {
        a.look(a.hold(.275,.783),.962,.392)
        a.near(a.hold(.792,1.236),-.084,.148,.217,-.128)
        for(const at of [1.22,1.374,1.485])a.blink(at,.054)
        a.sway(.091*a.hit(1.479))
      } else {
        a.p.yaw-=a.s*.47*a.hit(.496,.231)
        tour(a,.931)
      }
    }],
    [['hug','doubt','offer','grin'], a=>{
      if(a.lead) {
        a.hop(.312,.104,.22)
        a.p.yaw-=a.s*.524*a.hit(.532,.306)
        a.look(a.set(1.204),.669,-.209)
      } else squeeze(a,1.117,a.hit(1.388,.193))
    }],
    [['quiz','hunt','single','gasp'], a=>{
      if(a.lead) {
        a.far(a.hold(.205,.967),-.056,.397,.117,.942)
        a.look(a.hold(.377,1.145),-.839,-.164)
        a.blink(1.445)
      } else {
        a.look(a.set(.403),-.85,-.068-.281*a.set(1.071))
        a.far(a.set(1.006),.182,.283,.073,-.78,'point')
        a.p.stretch+=.095*a.hit(1.24,.271)
      }
    }],
  ],
  repeatR:[
    [['gaze','grin','bite','gasp'], a=>{
      if(a.lead) {
        a.near(a.hold(.171,.92),-.059,.359,.124,-1.08,'point')
        a.look(a.set(1.015),.59,-.481)
        a.blink(1.417)
      } else {
        cradle(a,.127,.769)
        const bite=a.hit(1.34,.069)+a.hit(1.427,.067)
        a.both(a.set(.938),-.035,.216+.077*a.set(1.048),.156,-.123,'fist')
        a.p.headPitch+=.159*bite-.228*a.set(.971)
        a.p.stretch+=.104*a.set(.957)-.074*bite
      }
    }],
    [['please','lean','floor','flail'], a=>{
      if(a.lead) {
        hang(a,.375)
        a.p.lift-=.112*a.hit(1.226,.256)
        a.look(a.set(.371),.676,.344)
        a.blink(1.234)
      } else {
        tiptoe(a,.189)
        a.look(a.set(.419),.536,-.431)
        a.near(a.set(1.012),-.105,.273-.321*a.set(1.171,.254),.166,-1.808,'point')
      }
    }],
    [['heave','down','count','slump'], a=>{
      if(a.lead) {
        tray(a,true)
        a.blink(1.472)
      } else {
        const tick=a.hit(.72)+a.hit(1.114)+a.hit(1.472)
        a.near(a.set(.394),-.115,.089,.186,.927,'fist')
        a.far(a.set(.432),-.154,.182-.104*tick,.202,.963,'point')
        a.look(a.hold(.471,1.499),.16,.412+.07*tick)
      }
    }],
    [['star','pillow','flail','peek'], a=>{
      if(a.lead) {
        tour(a,.185)
        a.look(a.set(1.19),-.868,.156)
        a.blink(1.263)
      } else {
        a.blink(.517)
        a.blink(.64)
        const splash=a.set(1.14,.174)
        a.both(a.hold(.852,1.297),-.03,.019+.318*splash,.099,-.624)
        a.p.stretch-=.149*a.hit(1.187)
        a.far(a.set(1.342),-.143,.173,.216,.641)
        a.blink(1.472)
      }
    }],
    [['quiz','hug','grin','laugh'], a=>{
      if(a.lead) {
        a.near(a.hold(.219,.71),-.123,.085,.168,.633,'fist')
        a.blink(.746)
      } else {
        a.far(a.hold(.051,.814),.193,.198,.102,-1.043)
        a.near(a.hold(.051,.814),-.038,.176,.125,-.872)
      }
      squeeze(a,a.lead?1.007:.871,.71*a.hit(1.183)+a.hit(1.404))
    }],
    [['hunt','gaze','tease','down'], a=>{
      if(a.lead) {
        a.look(a.hold(.147,.841),-.841,-.206)
        a.look(a.set(1.137),-.184,.663)
        a.far(a.set(1.019),.037,-.104+.151*a.set(1.269,.156),.112,.163,'fist')
        a.blink(1.44)
      } else {
        const ankle=a.set(.945,.359)
        a.look(a.set(.188),-.789+1.48*ankle,-.206+.762*ankle)
        a.near(a.set(.857),-.069,.245-.288*ankle,.127,-.627-1.242*ankle,'point')
      }
    }],
  ],
  entryCheckR:[
    [['please','lean','shrug','slump'], a=>{
      const turn=a.lead?a.hold(.223,.8,.249):a.set(1.073,.383)
      a.p.yaw-=a.s*Math.PI*.5*turn
      a.p.headYaw+=a.s*.732*turn
      a.both(a.hold(.331,1.385),-.049,.113,.089,-.192)
      if(a.lead)a.blink(1.456)
      else for(const at of [.592,1.456])a.hop(at-.156,.051,.156)
    }],
    [['call','gaze','strut','duck'], a=>{
      if(a.lead) {
        a.look(a.hold(.158,.811),-.847,-.148)
        a.blink(1.249)
      } else {
        a.hop(.979,.163,.27)
        a.both(a.set(.992),.018,.226,.121,-.087)
        a.sway(.092*a.hit(1.339))
      }
    }],
    [['ring','grin','push','aside'], a=>{
      if(a.lead) {
        a.far(a.hold(.031,.268,.106),.055,.228,.12,-1.169,'point')
        a.both(a.hold(.311,1.068),-.15+.178*a.set(.386,.274),.124,.166,-.173)
        a.blink(1.441)
      } else {
        const jam=a.hit(1.313,.155)
        a.both(a.set(.871),-.142+.159*jam,.136,.171,-.05)
        a.p.pitch+=.127*jam
        a.p.stretch-=.092*a.hit(1.441)
      }
    }],
    [['flail','down','measure','sky'], a=>{
      if(a.lead) {
        a.hop(.247,.113,.159)
        a.hop(.433,.111,.219)
        a.sway(.122*a.hold(.241,.82))
        a.blink(1.379)
      } else {
        const mass=a.set(1.049,.33)
        a.both(a.set(.792),.014,.121+.281*mass,.085,-1.136)
        a.p.stretch-=.077*a.hit(1.379)
        a.look(a.set(.962),-.172,-.602)
      }
    }],
    [['whisper','lean','count','lost'], a=>{
      if(a.lead) {
        a.far(a.hold(.241,.837),.143,.189,.114,-1.143+1.296*a.hit(.672))
        a.look(a.hold(.185,.879),-.739,.084)
        a.blink(1.446)
      } else {
        const high=a.set(1.149,.138)-a.set(1.379,.134)
        const other=a.set(1.218,.11)
        a.far(a.hold(.914,1.257),.129,.017+.286*high,.078,-1.037,'point')
        a.near(a.set(1.158),-.064,.017+.286*high,.179,-1.039,'point')
        a.look(a.set(.915),-.674+1.341*other,.313-.587*high)
      }
    }],
    [['quiz','gasp','wave','peek'], a=>{
      if(a.lead) {
        const reverse=a.hold(.174,1.277,.326)
        a.p.yaw-=a.s*1.372*reverse
        a.p.headYaw+=a.s*.567*reverse
        for(const at of [.457,.853,1.225,1.514])a.hop(at-.15,.046,.15)
      } else {
        a.far(a.set(.86),.154,.254+.11*a.pulse(.998,1.411,3.22),.079,-.994)
        a.near(a.set(1.134),-.036,.149,.11,-1.19,'point')
      }
    }],
  ],
} as const satisfies Scenes<'arrivalR'|'repeatR'|'entryCheckR'>
