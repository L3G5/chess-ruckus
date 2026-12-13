import type { Actor, Scenes } from './actor'

// The left shoulder gives the same little jerk at every heel click.
// With two left feet, the clicks are closer together.
function left(a:Actor, at:number) {
  const airborne=a.hop(at-.174,.077,.174)
  const stamp=a.hit(at,.089)
  a.sway(.106*airborne-.036*stamp)
  a.p.headPitch+=.101*stamp
  a.far(airborne,.089,.168,.09,-.38,'fist')
  a.near(airborne,-.063,-.072,.039,.23,'fist')
}
function crown(a:Actor, from:number, rise:number) {
  const grip=a.set(from)
  a.both(grip,.013,.354+.149*rise,.057,.14,'fist')
  a.look(grip,.193,-.229)
  a.p.stretch+=.078*rise
}
function aboutFace(a:Actor, at:number) {
  const skid=a.hold(at-.21,at,.124)
  a.p.pitch-=.264*skid
  a.far(skid,.157,.209,.077,-.772)
  a.near(skid,-.086,.192,.146,-.296)
  a.p.stretch-=.115*a.hit(at+.13)
  a.blink(at+.132)
}
function whistle(a:Actor) {
  const trill=a.hit(.548,.163)-a.hit(.682,.104)
  a.look(a.hold(.212,.818),-.59-.169*trill,-.143-.165*trill)
  a.sway(.054*trill)
}
export const pawns = {
  arrivalP:[
    // Reserve a place in the queue. K wrestles with an undersized crown.
    [['quiz','doubt','tug','gasp'], a=>{
      if(a.lead) {
        a.look(a.hold(.194,.636),-.723,.041)
        a.far(a.hold(.287,.935),.054,.398,.086,-.264)
        a.look(a.set(1.031),.763,-.35-.17*a.hit(1.31))
        a.blink(1.353)
      } else {
        const release=a.set(1.146,.164)
        crown(a,.36,release+.205*a.pulse(.589,1.14,4.44))
        a.p.stretch-=.125*a.hold(.742,1.17)
        a.sway(.083*a.hit(1.31))
      }
    }],
    [['vow','down','tease','doubt'], a=>{
      if(a.lead) {
        for(const at of [.34,.61,.88])left(a,at)
        a.look(a.set(1.183),-.702,.451)
      } else {
        a.p.headPitch+=.105*(a.hit(.393)+a.hit(.663)+a.hit(.933))
        a.far(a.set(1.028),.172,.127,.057,-1.35,'point')
        a.look(a.hold(1.044,1.367),-.863,.033)
      }
    }],
    // Open a flap. A's elbows keep knocking against the sides.
    [['pack','small','shrug','recoil'], a=>{
      if(a.lead) {
        const flap=a.set(.378)
        a.far(a.hold(.207,.907),-.135+.298*flap,.042+.198*flap,.212,-.16-.973*flap,'fist')
        a.blink(1.36)
      } else {
        const rattle=a.hit(1.27,.084)-a.hit(1.43,.084)
        a.both(a.hold(.605,1.442),.033,.142,.124,-.23)
        a.sway(.154*rattle)
        a.hop(1.27,.078,.16)
        a.p.yaw+=a.s*.229*rattle
      }
    }],
    // The applicant can salute, but can never complete a step backwards.
    [['vow','squint','scold','small'], a=>{
      if(a.lead) {
        a.far(a.hold(.146,.94),-.014,.308,.098,.921)
        left(a,.51)
        aboutFace(a,1.368)
      } else {
        a.near(a.hold(.83,1.29),-.048,.235,.121,-.861,'point')
        a.look(a.hold(1.238,1.417),.561,.493)
        if(a.set(1.433)>.47)a.p.face='smile'
      }
    }],
    [['down','grin','shrug','catch'], a=>{
      const swing=a.hit(.45,.326)-a.hit(.83,.343)+a.hit(1.26,.357)
      if(a.lead) {
        a.look(a.hold(.205,1.407),.681+.186*swing,.455)
        a.blink(1.47)
      } else {
        a.sway(.183*swing)
        a.far(a.set(.154),.125,.159-.189*swing,.029,-1.213)
        a.near(a.set(.154),-.044,.159+.189*swing,.064,-1.213)
        a.hop(1.329,.068,.141)
      }
    }],
    [['ear','star','wave','stare'], a=>{
      whistle(a)
      if(!a.lead) {
        const kiss=a.hold(.914,1.362,.112), release=a.set(1.346,.182)
        a.look(a.set(.937),-.47-.255*release,-.046)
        a.far(a.set(.915),-.151+.347*release,.176+.086*release,.22,-.143-1.26*release)
        if(kiss>.35)a.p.face='kiss'
        a.blink(1.304,.119)
      } else a.look(a.set(1.221),.847,.132)
    }],
  ],
  repeatP:[
    [['tease','squint','tug','gasp'], a=>{
      if(a.lead) {
        a.far(a.hold(.162,.79),.133,.113,.064,-1.311,'point')
        a.near(a.hit(.47,.204),-.053,.429,.167,.32,'fist')
        a.p.stretch+=.086*a.hit(1.27)
        a.blink(1.42)
        a.look(a.set(1.259),.699,.313)
      } else {
        a.near(a.hold(.663,.978),-.073,.314,.084,-.617,'point')
        crown(a,1.025,1-a.set(1.217,.203))
        a.p.stretch-=.087*a.hit(1.42)
        if(a.set(1.414)>.39)a.p.face='smug'
      }
    }],
    [['star','down','count','stare'], a=>{
      if(a.lead) {
        a.far(a.hold(.217,.755),.073,-.061,.119,-2.418,'point')
        a.look(a.hold(.276,.655),-.261,.512)
        left(a,1.15)
        left(a,1.36)
      } else {
        const count=a.hit(1.15,.094)+a.hit(1.36,.094)
        a.far(a.set(.95),.113,.113-.135*count,.083,-1.964,'point')
        a.look(a.set(1.031),.598,.412+.095*count)
      }
    }],
    [['push','pack','scold','peek'], a=>{
      const pop=a.hit(1.31,.138)
      if(a.lead) {
        const strain=a.hold(.22,1.224)
        a.both(strain,.046+.069*a.hit(.47),.149+.124*a.hit(.68),.156,-.21)
        a.p.stretch-=.097*strain
        a.far(a.set(1.019),-.159,.133+.097*pop,.215,.385)
        a.p.headPitch+=.271*pop
        if(pop>.36)a.p.face='kiss'
      } else {
        a.near(a.hold(.442,1.232),-.076,.073+.133*pop,.173,-.51,'fist')
        a.sway(.119*pop)
        a.blink(1.33)
      }
    }],
    [['please','doubt','wait','slump'], a=>{
      if(a.lead) {
        a.look(a.hold(.366,.819),-.914,.065)
        a.far(a.hold(.275,.746),.176,.184,.075,-1.012)
        aboutFace(a,1.28)
      } else {
        a.near(a.hold(.882,1.272),-.047,.21-.156*a.hit(1.11),.123,-.89,'point')
        a.look(a.set(1.286),.024,.062)
      }
    }],
    [['squint','grin','tug','doubt'], a=>{
      if(a.lead) {
        a.look(a.hold(.224,1.296),.625,.455-.089*a.hit(.507))
        a.blink(1.391)
      } else {
        const stop=a.set(.491,.169), strain=a.hold(.884,1.316)
        a.sway(.176*a.hit(.47,.341)*(1-stop)-.055*stop)
        a.both(a.set(.352),.093-.169*stop,.159-.196*stop,.105,.18,'fist')
        a.p.stretch+=.16*strain-.103*a.hit(1.39)
        a.p.headPitch+=.128*a.pulse(1.024,1.242,6)
        a.blink(1.335)
      }
    }],
    [['ear','gaze','pour','aside'], a=>{
      whistle(a)
      if(a.lead)a.look(a.hold(.971,1.393),.742,.302)
      else {
        const steam=a.hit(1.236,.192)
        a.far(a.set(.896),.15,.173+.179*steam,.081,-.81+.56*steam,'point')
        a.near(a.set(.915),-.064,.035,.122,.624,'fist')
        if(steam>.32)a.p.face='kiss'
        a.p.stretch+=.111*steam-.034*a.hit(1.34)
      }
    }],
  ],
  entryCheckP:[
    [['quiz','duck','grin','recoil'], a=>{
      if(a.lead) {
        a.near(a.hold(.264,.814),-.136,.191,.195,.48,'fist')
        a.look(a.hold(.267,.889),.322,.3)
        a.blink(1.279)
      } else {
        a.p.stretch-=.071*a.hold(.324,1.152)
        a.hop(1.269,.248,.191)
        a.both(a.hit(1.365,.144),.032,.345,.057,-.414)
      }
    }],
    [['floor','peek','tease','run'], a=>{
      if(a.lead) {
        for(const at of [.41,.65,1.12,1.29,1.42])a.hop(at-.127,.051,.127)
        a.sway(.084*(a.hit(.39)-a.hit(.634)))
        a.look(a.set(1.242),-.978,.067)
      } else {
        a.sway(.117*(a.hit(.46)-a.hit(.7)))
        a.near(a.set(.937),-.046,.157,.105,-1.112,'point')
        a.p.headPitch+=.137*a.hit(1.372)
      }
    }],
    [['please','gasp','clutch','grin'], a=>{
      if(a.lead) {
        a.both(a.hold(.235,1.107),-.021,.299+.115*a.hit(.56),.082,-.22)
        a.sway(-.083*a.hit(.559))
        a.blink(1.324)
      } else {
        const gulp=a.hit(1.212,.104)-a.hit(1.325,.095)
        a.both(a.set(.754),-.132,.184+.054*gulp,.214,.86)
        a.p.headPitch-=.211*gulp
        a.p.stretch+=.081*gulp
      }
    }],
    [['offer','gaze','count','stare'], a=>{
      const snap=a.hit(1.16,.145)
      if(a.lead) {
        a.near(a.hold(.287,1.046),-.018,.136,.173,-1.17)
        a.sway(.112*a.hit(1.38))
        a.blink(1.38)
      } else {
        a.both(a.hold(.653,1.124),-.145+.114*snap,.125,.2,.32,'fist')
        a.far(a.set(1.158),-.141,.158,.224,.363,'fist')
        a.near(a.set(1.153),-.069,.207,.153,-1.051,'point')
        a.p.headPitch+=.191*a.hit(1.414)
      }
    }],
    [['single','doubt','offer','peek'], a=>{
      if(a.lead) {
        a.far(a.hold(.292,.775),.065,-.043,.121,-2.241,'point')
        a.look(a.set(1.225),.518,.361)
      } else {
        a.far(a.set(.978),.045,.089-.187*a.hit(1.27),.136,-1.117)
        a.near(a.set(.988),-.055,.089-.187*a.hit(1.47),.136,-1.117)
        a.sway(.08*(a.hit(1.27)-a.hit(1.47)))
      }
    }],
    [['gasp','grin','tease','shield'], a=>{
      if(a.lead) {
        a.sway(.153*a.hit(.384))
        a.near(a.hold(.224,1.228),-.044,.278+.041*a.pulse(.433,.789,4.7),.092,.166)
        a.blink(.384)
        a.look(a.set(1.265),-.465,.149)
      } else {
        const curl=a.hit(1.345,.068)+a.hit(1.463,.068)
        a.near(a.set(.985),-.065-.059*curl,.224,.171,-.586+.843*curl,'point')
        a.p.headRoll+=a.s*.119*a.set(1.092)
      }
    }],
  ],
} as const satisfies Scenes<'arrivalP'|'repeatP'|'entryCheckP'>
