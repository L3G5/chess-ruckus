import type { Actor, Scenes } from './actor'

function mosquito(a:Actor, at:number) {
  const dart=a.hit(at,.209)
  a.look(a.hold(at-.318,at+.087),.584-.976*dart,-.24-.311*dart)
  a.sway(.062*dart)
}
function train(a:Actor, at:number) {
  const hem=a.hold(at-.324,at+.169)
  a.far(hem,.076,.073,.128-.384*a.set(at-.243,.313),.134,'fist')
  a.p.yaw-=a.s*.654*hem
  a.look(hem,-.962,.381)
}
function bow(a:Actor, w:number) {
  a.p.pitch+=.189*w
  a.sway(.085*w)
  a.p.headPitch+=.303*w
  a.p.stretch-=.124*w
  a.far(w,-.125,.072,.176,.766,'fist')
  a.near(w,-.112,.015,.192,-.828)
}
function exits(a:Actor, begin:number, duration:number) {
  // A pair of doors in front, on the sides, behind and overhead.
  const open=a.hold(begin-.143,begin+duration)
  const fan=a.set(begin,duration)
  const sweep=Math.sin(fan*Math.PI)
  a.far(open,-.074+.263*sweep,.053+.32*fan,.166-.189*fan,-.837)
  a.near(open,-.102+.095*sweep,.053+.32*fan,.166-.189*fan,-.837)
  a.look(open,-.831+1.578*fan,.123-.304*sweep)
  a.p.yaw-=a.s*.514*sweep
  a.sway(.118*open)
}
function bouquet(a:Actor, at:number) {
  const sniff=a.hit(at,.176)
  a.both(a.hold(at-.413,at+.088),-.123,.051+.141*sniff,.206,-.165,'fist')
  a.p.pitch+=.143*sniff
  a.blink(at,.171)
  a.p.stretch+=.082*sniff
}
function runway(a:Actor, reverse:boolean) {
  const turn=(reverse?-1:1)*a.hold(.026,.617,.252)
  a.p.yaw-=a.s*.729*turn
  a.p.headYaw+=a.s*.286*turn
  a.far(a.hold(.073,.762),.184,.067+.231*a.hit(.279,.213),.047,-1.179)
}
export const queens = {
  arrivalQ:[
    [['star','hunt','grin','doubt'], a=>{
      if(a.lead) {
        a.far(a.hold(.152,.852),.079,.302,.089,-.56)
        a.p.headPitch-=.147*a.hit(.697)
        mosquito(a,1.336)
      } else {
        mosquito(a,.831)
        const clap=a.hit(1.316,.185)
        a.both(a.set(.95),.021-.188*clap,.24,.183,-.433)
        a.blink(1.316)
      }
    }],
    [['hunt','strut','call','stare'], a=>{
      if(a.lead) {
        a.near(a.hold(.226,.8),-.064,.053,.125,-.139,'fist')
        a.look(a.set(.348,.476),.938,.369)
        a.blink(1.445)
      } else {
        train(a,.628)
        a.look(a.set(.881),-.852,-.118)
        a.far(a.set(.994),-.047,.231,.176,.223)
        a.p.stretch+=.062*a.hit(1.445)
      }
    }],
    [['quiz','grin','tease','heave'], a=>{
      if(a.lead) {
        bow(a,a.hit(.405,.221)+a.set(1.014,.26))
        a.blink(.405)
      } else {
        const lower=a.set(1.018,.231)
        a.near(a.set(.768),-.042,.342-.248*lower,.121,-1.249)
        a.look(a.set(.834),.613,.014+.293*lower)
      }
    }],
    [['offer','ear','star','gasp'], a=>{
      if(a.lead) {
        a.far(a.hold(.157,.781),-.028+.205*a.set(.27),.181,.138,-1.147,'fist')
        a.p.headYaw+=a.s*.266*a.pulse(1.114,1.409,3.16)
        a.blink(1.45)
      } else exits(a,1.036,.414)
    }],
    [['quiz','aside','gaze','stare'], a=>{
      if(a.lead) {
        a.both(a.hold(.272,.887),.116-.179*a.set(.402,.231),.101,.112,-.13)
        a.blink(1.397)
      } else {
        bouquet(a,1.204)
        a.both(a.set(1.214,.183),-.102,.184,.196,.146,'fist')
        a.p.stretch-=.107*a.hit(1.397)
        if(a.set(1.296)>.46)a.p.face='shock'
      }
    }],
    [['strut','gaze','lift','gasp'], a=>{
      if(a.lead) {
        runway(a,false)
        a.look(a.set(1.133),.616,.387)
        a.blink(1.347)
      } else {
        const up=a.set(1.218,.172)
        a.both(a.set(.711),-.033,-.056+.352*up,.143,-1.038)
        a.p.stretch+=.133*up-.148*a.hit(1.171,.178)
        a.blink(1.347)
      }
    }],
  ],
  repeatQ:[
    [['quiz','ear','star','wait'], a=>{
      if(a.lead) {
        mosquito(a,.494)
        a.both(a.set(.341),.012-.121*a.hit(.628,.175),.211,.151,-.376)
        a.look(a.set(1.158),.093,-.37)
        a.blink(1.594)
      } else {
        a.near(a.hold(.39,1.131),-.027,.265,.131,-.147)
        const high=a.hit(1.5,.18)
        a.p.headPitch-=.184*high
        a.far(a.set(1.084),.102,.274+.14*high,.082,-.211,'point')
        if(high>.33)a.p.face='shock'
      }
    }],
    [['down','doubt','tease','recoil'], a=>{
      if(a.lead) {
        const tug=a.hit(1.281,.19)
        a.both(a.hold(.32,1.328),-.091,.066+.162*tug,.164,-.183,'fist')
        a.sway(.139*tug)
        a.blink(1.547)
      } else {
        train(a,.53)
        a.sway(-.092*a.hit(1.369))
        a.look(a.set(1.259),-.826,-.106)
        a.blink(1.566)
      }
    }],
    [['doubt','heave','slump','gasp'], a=>{
      if(a.lead) {
        a.look(a.hold(.147,1.354),.604,.359-.262*a.hit(1.23,.173))
        a.blink(1.388)
      } else {
        const spring=a.set(1.045,.131)
        bow(a,a.set(.057,.215)-.611*spring+.134*a.hit(1.293))
        a.p.stretch+=.058*spring-.054*a.hit(1.388)
        a.blink(.592)
      }
    }],
    [['quiz','hunt','clutch','grin'], a=>{
      if(a.lead) {
        exits(a,.185,.503)
        a.near(a.set(1.055),-.042,.179,.141,-1.172,'point')
        a.look(a.set(1.071),.66,.195)
      } else {
        const close=a.set(.971,.233)
        a.both(a.set(.759),.046-.171*close,.187,.188,-.196)
        a.p.stretch-=.128*a.hit(1.321)
        a.blink(1.321)
      }
    }],
    [['offer','gaze','scold','peek'], a=>{
      if(a.lead) {
        const shake=a.pulse(1.174,1.438,5.01)
        a.both(a.hold(.184,1.435),-.116,.074+.041*shake,.177,-.33,'fist')
        a.sway(.082*shake)
        a.blink(1.429)
      } else {
        bouquet(a,.701)
        a.look(a.set(.958),.468,.347)
        a.near(a.set(1.009),-.061,.127+.092*a.hit(1.333),.142,-1.419,'point')
      }
    }],
    [['star','grin','hug','heave'], a=>{
      if(a.lead) {
        runway(a,true)
        a.both(a.set(.958),-.109,.172-.142*a.hit(1.425),.174,-1.162)
        a.p.stretch-=.114*a.hit(1.357)
        a.blink(1.367)
      } else {
        const leap=a.hop(1.044,.226,.313)
        a.sway(.035*leap)
        a.both(leap,-.082,.253,.167,-.691)
      }
    }],
  ],
  entryCheckQ:[
    [['star','lost','hunt','aside'], a=>{
      if(a.lead) {
        const pull=a.set(.232,.193)
        a.far(a.hold(.071,.773),-.118+.322*pull,.244,.156,-.046-.974*pull,'fist')
        a.p.yaw-=a.s*.708*a.hit(.312,.279)
        a.blink(1.417)
      } else {
        const tryDoor=a.hit(1.287)-a.hit(1.417)
        a.far(a.set(.904),.144,.132+.076*tryDoor,.133,-.837*tryDoor,'fist')
        a.look(a.set(.884),-.826,.174)
      }
    }],
    [['nope','grin','stretch','recoil'], a=>{
      if(a.lead) {
        a.near(a.hold(.15,.754),-.073,.229,.104,-.218+.629*a.hit(.54))
        a.look(a.set(1.032),-.547,-.366)
        a.blink(1.485)
      } else {
        const reach=a.set(.934,.492)
        a.near(reach,.006,.128+.279*reach,.094,-.573,'point')
        a.sway(-.087*reach)
        a.p.stretch+=.139*reach
      }
    }],
    [['call','gasp','hush','doubt'], a=>{
      if(a.lead) {
        a.p.stretch+=.139*a.hit(.439,.198)-.092*a.hit(.589)
        a.blink(.538)
        a.look(a.set(1.066),.443,.356)
      } else {
        a.near(a.hold(.314,.805),-.031,.282,.11,-.271)
        const rock=a.hit(1.196,.172)-a.hit(1.411,.185)
        a.far(a.set(.996),-.095,.089+.084*rock,.183,-.962)
        a.near(a.set(.991),-.092,.087-.091*rock,.191,-.962)
        a.sway(.121*rock)
      }
    }],
    [['hunt','grin','hush','gasp'], a=>{
      if(a.lead) {
        a.near(a.hold(.313,.814),-.045,.22-.191*a.hit(.538),.121,-1.165,'point')
        a.look(a.set(1.005),.836-1.781*a.set(1.348),-.105)
      } else {
        const cue=a.hit(1.443,.125)
        a.near(a.set(.918),-.036,.16+.191*cue,.079,-.427,'point')
        a.far(a.set(1.191),.137,.349-.22*cue,.085,-.879,'point')
        a.blink(1.491)
      }
    }],
    [['scold','strut','grin','duck'], a=>{
      if(a.lead) {
        a.far(a.hold(.194,.842),.181,.162,.082,-1.211,'point')
        a.look(a.hold(.283,.834),-.888,.159)
        a.sway(.104*a.hit(1.34))
      } else {
        const part=a.set(1.014,.246)
        a.both(a.set(.761),-.164+.208*part,.171,.174,-.16-.92*part)
        a.p.stretch+=.091*a.hit(1.174)
        a.p.pitch+=.098*a.hit(1.26)
        a.sway(.079*a.set(1.103))
      }
    }],
    [['offer','gaze','squint','aside'], a=>{
      if(a.lead) {
        a.near(a.hold(.121,1.212),-.027,.185,.137,-1.129)
        a.far(a.set(.281),-.083,.039,-.221,.436,'fist')
        a.blink(1.314)
      } else {
        const kiss=a.hit(.711,.207)
        if(kiss>.37)a.p.face='kiss'
        a.p.pitch+=.172*kiss-.079*a.hit(.84)
        a.blink(.806)
        a.near(a.set(.973),-.041,.161,.118,-.984,'point')
        a.look(a.set(1.009),.908,.212)
      }
    }],
  ],
} as const satisfies Scenes<'arrivalQ'|'repeatQ'|'entryCheckQ'>
