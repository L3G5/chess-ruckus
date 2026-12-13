import type { Actor, Scenes } from './actor'

function scent(a:Actor, at:number) {
  const breath=a.hit(at,.154)
  a.look(a.hold(at-.304,at+.181),.844,-.226*breath)
  a.p.pitch+=.092*breath
  a.p.stretch+=.093*breath
  a.blink(at,.126)
}
function reins(a:Actor, at:number) {
  const yank=a.hit(at,.093)-a.hit(at+.098,.106)
  const seat=a.hold(at-.264,at+.317)
  a.far(seat,-.069,.108+.082*yank,.172,.19,'fist')
  a.near(seat,-.072,.108-.082*yank,.172,.19,'fist')
  a.p.headYaw+=a.s*.401*yank
  a.sway(.079*yank)
}
function sign(a:Actor, brow:boolean) {
  const start=brow?1.19:1.15
  const stroke=a.set(start-.083,.166), across=a.set(start+.087,.162)
  const pen=a.hold(start-.382,start+.215)
  // One vertical and one horizontal. Both alphabets read the corner.
  a.near(pen,-.148+.142*across,(brow?.207:-.089)+.197*stroke,.177,-.251-.731*across,'point')
  a.look(pen,.445+.276*across,(brow?.063:.555)-.217*stroke)
  a.p.pitch+=.092*pen
}
function scissors(a:Actor, at:number) {
  const snip=a.hit(at,.127)
  a.far(a.hold(at-.288,at+.036),.121-.102*snip,.321,.073,-.428+.715*snip,'point')
  a.blink(at)
  a.sway(.093*snip)
}
function gate(a:Actor, at:number) {
  const swing=a.hit(at,.234)
  a.far(a.hold(at-.334,at+.181),.043+.143*swing,.086,.141-.327*swing,-.172-1.127*swing,'fist')
  a.look(a.hold(at-.247,at+.16),-.753,.243)
}
export const knights = {
  arrivalN:[
    [['quiz','strut','pillow','gasp'], a=>{
      if(a.lead) {
        scent(a,.68)
        a.look(a.set(1.164),.601,.318)
      } else {
        const roll=a.hit(1.24,.193)-a.hit(1.41,.179)
        a.sway(-.103*roll)
        a.p.yaw+=a.s*.48*roll
        a.both(a.set(.997),.012,.286,.063,-.526)
      }
    }],
    // The whole horse fits. K suddenly remembers whose trousers these are.
    [['grin','stare','down','small'], a=>{
      if(a.lead) {
        const tuck=a.set(.301,.393)
        a.p.stretch-=.229*tuck*(1-.762*a.set(.97))
        a.both(tuck,-.106,.061-.103*tuck,.156,.194,'fist')
        a.blink(.694)
      } else {
        a.both(a.set(1.061),.049,-.066,.074,.399,'fist')
        a.sway(.097*(a.hit(1.207)-a.hit(1.412)))
        a.look(a.set(.91),-.43+.797*a.set(1.227),.66)
      }
    }],
    [['call','doubt','tug','peek'], a=>{
      if(a.lead) {
        a.near(a.hold(.245,.869),-.047,.242,.121,-.836,'point')
        a.look(a.hold(.202,1.098),.945,-.327)
        a.blink(1.305)
      } else {
        reins(a,.57)
        a.look(a.hold(.757,1.134),-1.112,-.158)
        a.sway(.103*a.hit(1.305,.201))
        a.p.pitch-=.168*a.hit(1.305,.201)
      }
    }],
    [['floor','down','star','stare'], a=>{
      if(a.lead) {
        const bend=a.set(.397,.178)
        a.far(a.hold(.141,.764),-.097+.194*bend,-.049,.171,-2.354+.797*bend,'point')
        a.look(a.hold(.336,1.327),.338+.309*bend,.519)
      } else {
        sign(a,false)
        a.hop(1.329,.047,.093)
        a.sway(.101*a.hit(1.469))
      }
    }],
    [['gaze','strut','vow','doubt'], a=>{
      if(a.lead) {
        a.look(a.hold(.151,.842),.684,-.247)
        a.blink(1.464)
      } else {
        a.far(a.hit(.53,.228),.071,.429,.06,.135)
        a.near(a.set(.917),-.135,.079+.046*a.hit(1.145),.168,.722,'fist')
        scissors(a,1.44)
      }
    }],
    [['star','hunt','tease','gasp'], a=>{
      if(a.lead) {
        const leap=a.hop(.285,.244,.434)
        a.both(leap,-.064,.108,.142,.612,'fist')
        gate(a,1.28)
      } else {
        a.look(a.hold(.278,.829),.65,.059-.411*a.hit(.486,.221))
        a.near(a.set(.995),-.059,.142,.129,-1.337,'point')
      }
    }],
  ],
  repeatN:[
    [['gaze','doubt','please','grin'], a=>{
      if(a.lead) {
        scent(a,.46)
        const dust=a.hit(1.19)+a.hit(1.47)
        a.near(a.set(.964),-.042,.258-.189*dust,.106,-.409-.724*dust)
      } else {
        const back=a.set(.792,.328)
        a.p.yaw-=a.s*1.438*back
        a.p.headYaw+=a.s*.279*back
        a.far(back,-.062,.094,-.176,.386)
        a.sway(.061*a.hit(1.276))
      }
    }],
    [['down','peek','strut','gasp'], a=>{
      if(a.lead) {
        a.both(a.hold(.221,.757),.068,-.058,.082,.279,'fist')
        a.sway(.084*a.hit(.55))
        a.look(a.set(.954),.622,.405)
      } else {
        a.both(a.hold(.214,1.163),-.087,-.052,.151,.191,'fist')
        const turn=a.set(1.056,.252)
        a.p.yaw-=a.s*.945*turn
        a.sway(.111*a.hit(1.305))
        a.hop(1.274,.081,.186)
      }
    }],
    [['doubt','gaze','single','tug'], a=>{
      if(a.lead) {
        reins(a,.47)
        a.look(a.hold(.544,.842),-1.139,-.07)
        a.hop(1.189,.064,.131)
      } else {
        reins(a,1.182)
        a.far(a.set(1.264),.141,.188,.085,-1.131,'point')
        a.p.pitch-=.126*a.hit(1.404)
      }
      a.sway(.143*a.hit(1.381,.178))
    }],
    [['scold','grin','offer','shield'], a=>{
      if(a.lead) {
        a.look(a.hold(.207,.832),.627,.484)
        a.p.headPitch-=.282*a.set(1.107,.166)
        a.p.headRoll+=a.s*.268*a.set(1.277,.166)
        a.blink(1.47)
      } else {
        a.hop(.43,.061,.13)
        sign(a,true)
      }
    }],
    [['quiz','strut','vow','laugh'], a=>{
      if(a.lead) {
        a.look(a.hold(.186,.885),.53,-.176)
        a.blink(.549)
      } else {
        scissors(a,.51)
        a.look(a.set(1.036),-.759,.038)
        a.far(a.set(.966),.164,.201,.086,-1.101)
        a.far(a.set(1.278,.156),.016,.337,.092,.815)
        a.p.stretch-=.052*a.hit(1.47)
      }
    }],
    [['tease','doubt','quiz','stare'], a=>{
      if(a.lead) {
        a.look(a.hold(.281,.839),.786,.193)
        a.sway(.095*(a.hit(1.19)+a.hit(1.35)))
        a.look(a.set(1.349),-.733,.127)
      } else {
        gate(a,.55)
        const tap=a.hit(1.16,.082)+a.hit(1.32,.082)
        a.far(a.hold(.824,1.33),-.018+.178*tap,.213,.175,-.169,'fist')
        a.look(a.set(.845),-.852,.085+.215*a.set(1.311))
      }
    }],
  ],
  entryCheckN:[
    [['wait','laugh','call','recoil'], a=>{
      if(a.lead) {
        a.near(a.hold(.302,.943),-.131,.234,.223,.239,'point')
        a.blink(1.49)
      } else {
        a.p.headPitch-=.217*a.hit(.54)+.116*a.hit(.692)
        const bark=a.hit(1.48,.095)
        a.p.pitch+=.159*bark
        a.p.stretch-=.134*bark
        a.both(a.set(1.162),-.082,.067,.161,.147,'fist')
      }
    }],
    [['deny','stare','grin','fold'], a=>{
      if(a.lead) {
        a.near(a.hold(.221,.762),-.052,.316,.116,-.086)
        a.sway(.094*a.hit(.43))
        a.blink(.43)
      } else {
        const hug=a.set(.94,.24)
        a.both(hug,-.151,.084,.203,.718,'fist')
        a.p.headRoll+=a.s*.246*hug
        a.blink(1.33,.178)
      }
    }],
    [['call','gaze','stretch','slump'], a=>{
      if(a.lead) {
        const bar=a.set(.351,.229)
        a.both(a.hold(.127,1.085),.009,.344-.348*bar,.127,-1.277)
        a.p.stretch-=.151*a.hit(.58)
        a.look(a.set(1.196),.721,-.412)
      } else {
        const raise=a.set(1.096,.33)
        a.both(a.set(.889),.002,.131+.384*raise,.081,-.922)
        a.p.stretch+=.084*raise
      }
    }],
    [['curtsey','fold','count','doubt'], a=>{
      if(a.lead) {
        a.p.pitch+=.19*a.hit(.49,.225)
        const fore=a.hit(1.17,.086)+a.hit(1.39,.087)
        a.both(a.set(.895),-.055-.119*fore,.193,.182,-.627)
        for(const at of [1.238,1.458])a.hop(at-.14,.057,.14)
      } else {
        a.look(a.set(.891),.572,.147+.264*(a.hit(1.238)+a.hit(1.458)))
        a.far(a.set(1.037),.092,.206,.089,-.821,'point')
      }
    }],
    [['pack','ear','call','doubt'], a=>{
      if(a.lead) {
        a.far(a.hold(.208,.91),-.128+.142*a.set(.403,.215),.102+.038*a.pulse(.32,.604,7),.194,-.161,'point')
        a.look(a.hold(.143,.928),.059,.421)
        a.blink(1.437)
      } else {
        a.p.headPitch-=.16*a.hit(1.18,.078)+.227*a.hit(1.312,.078)+.32*a.hit(1.437,.081)
        a.look(a.set(1.463),-.549,.023)
      }
    }],
    [['duck','strut','aside','sky'], a=>{
      if(a.lead) {
        a.both(a.hold(.14,.745),-.079,.433,.171,.393)
        a.p.stretch-=.08*a.hit(.35)
        a.blink(.395)
      } else {
        a.hop(.136,.138,.214)
        a.far(a.set(.908),.174,.169,.064,-1.179,'point')
      }
      a.look(a.set(a.lead?.924:.532,.31),-.893,-.301+.293*a.set(1.173,.31))
    }],
  ],
} as const satisfies Scenes<'arrivalN'|'repeatN'|'entryCheckN'>
