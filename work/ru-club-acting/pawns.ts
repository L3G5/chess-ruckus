import type { Scenes } from './actor'

export const pawns = {
  twins:[
    // One ticket. The inspector punches it, the second passenger palms it.
    [['scold','peek','hush','small'], a=>{
      if(a.lead) {
        const punch=a.hit(.56,.092)
        a.far(punch,.055,.147,.142,-.38,'fist')
        a.p.stretch-=.078*punch
        a.blink(1.265)
      } else {
        const hide=a.set(.624)
        a.near(hide,-.065,.046-.118*hide,.139-.347*hide,.7,'fist')
        a.look(a.hold(.37,.822),.242,.384)
      }
    }],
    // Identical haircuts. The same little sweep from temple to fringe.
    [['tip','doubt','bounce','stare'], a=>{
      const at=a.lead?.47:1.33
      const trim=a.hold(at-.29,at+.132)
      const snip=a.hit(at,.14)
      a.far(trim,.061-.13*snip,.396+.064*snip,.19,.59+.57*snip)
      a.look(trim,.068,-.186)
      if(a.lead) a.look(a.set(1.25),.788,-.185)
      a.blink(at)
    }],
    // Steam builds in both pistons, whistling through the last stroke.
    [['quiz','heave','run','recoil'], a=>{
      if(a.lead) {
        const fan=a.pulse(.217,.88,3.42)
        a.far(a.hold(.143,.802),.078,.22+.087*fan,.107,-.43+.542*fan)
        a.blink(1.52)
        a.sway(.113*a.hit(1.55))
      } else {
        const w=a.hold(.612,1.469), pump=a.pulse(.675,1.427,2.275)
        a.far(w,.049,.091+.15*pump,.096,-.24,'fist')
        a.near(w,-.046,.091-.15*pump,.096,-.24,'fist')
        a.sway(.074*pump)
        a.look(a.hit(1.52,.18),.48,-.467)
      }
    }],
    // Reciting earns a sweet. The wrong twin has already enjoyed it.
    [['vow','grin','aside','gasp'], a=>{
      if(a.lead) {
        a.p.headPitch+=.11*(a.hit(.327)+a.hit(.606))
        a.look(a.hold(.835,1.42),.716,.372)
      } else {
        const lick=a.hold(.472,.992)
        a.far(lick,-.125,.126,.234,.458,'fist')
        a.p.blink=Math.max(a.p.blink,.99*a.hit(.886,.172))
        const tuck=a.set(1.104)
        a.far(tuck,.08-.122*tuck,.044-.098*tuck+.048*a.pulse(1.2,1.427,7),-.152,-.25,'fist')
      }
    }],
    // Measure the hat. Close one ear, then the other.
    [['measure','down','ear','peek'], a=>{
      if(a.lead) {
        const wide=a.hold(.234,.837)
        a.far(wide,-.051+.253*a.set(.333),.132,.086,-.25)
        a.near(wide,-.052,.132,.086,-.18)
        a.look(wide,.159,.244)
        a.p.stretch-=.066*a.hit(1.486)
      } else {
        a.far(a.set(.917),.094-.076*a.set(1.12,.12),.268,.129,-.09)
        a.near(a.set(1.047),.069-.072*a.set(1.32,.12),.268,.104,-.092)
        a.sway(.095*(a.hit(1.24)-a.hit(1.44)))
      }
    }],
    // Open a place in the corner. Shuffle over in two little steps.
    [['scold','ear','wave','lost'], a=>{
      const corner=a.hold(.28,.879)
      if(a.lead) {
        a.look(corner,-.614,.098)
        a.far(corner,.173,.058,.113,-1.3,'point')
        a.look(a.set(1.24),.962,.03)
      } else {
        const curl=a.hit(1.085)+a.hit(1.301)
        a.far(a.hold(.792,1.204),.064-.054*curl,.283,.136,-.514+1.001*curl)
        a.hop(1.12,.051,.15)
        a.hop(1.3,.067,.18)
        a.sway(.128*(a.hit(1.224)-a.set(1.321)))
      }
    }],
  ],
  chain:[
    // A solemn promise of protection gives way to homework.
    [['please','vow','pack','slump'], a=>{
      if(a.lead) {
        const over=a.hold(.226,.648)
        a.p.yaw-=a.s*.513*over
        a.look(over,-1.03,.043)
        a.look(a.set(1.196),.621,.431)
      } else {
        a.far(a.hold(.542,.982),-.121,.093,.168,.821,'fist')
        const scratch=a.pulse(1.135,1.5,5.872)
        a.far(a.set(1.024),-.105+.15*a.set(1.159,.384),.048+.049*scratch,.206,-.226+.32*scratch,'point')
      }
    }],
    // The mountain grows a peak and develops a very local earthquake.
    [['stretch','gaze','floor','flail'], a=>{
      const quake=a.pulse(.628,1.377,8.113)
      if(a.lead) {
        const peak=a.hold(.31,1.01)
        a.both(peak,-.052,.533,.12,.725)
        a.sway(.079*quake)
        a.p.stretch+=.048*quake
      } else a.look(a.set(.605,.309),.702,.516+.037*quake)
    }],
    // The catcher signals a correction just as the other pawn loses balance.
    [['quiz','catch','flail','gasp'], a=>{
      if(a.lead) {
        const fall=a.hold(.396,1.147,.29)
        a.p.pitch-=.28*fall
        a.sway(.142*fall)
        a.hop(1.071,.121,.179)
      } else {
        const wave=a.pulse(.767,1.404,3.2)
        a.far(a.hold(.625,1.319),.088+.086*wave,.21+.096*wave,.086,-.95+.67*wave)
        a.look(a.hit(1.216,.254),.88,-.303)
      }
    }],
    // Follow the thread all the way back to the sleeve.
    [['squint','down','clutch','recoil'], a=>{
      const unravel=a.hold(.762,1.211)
      if(a.lead) {
        a.near(a.hold(.296,1.168),-.097,.127,.207-.314*unravel,.17,'fist')
        a.p.pitch-=.184*unravel
        a.look(unravel,.847,.234)
      } else {
        a.sway(.096*a.pulse(.86,1.24,5.55))
        a.p.stretch-=.103*unravel
        a.blink(1.22)
      }
    }],
    // The wrong kind of cover. Turn a shoulder, rub palms, wait for lotion.
    [['quiz','lean','offer','aside'], a=>{
      if(a.lead) {
        const back=a.hold(.284,1.076,.292)
        a.p.yaw-=a.s*1.513*back
        a.p.headYaw+=a.s*.482*back
        a.far(back,-.12,.007,-.255,.649,'fist')
        a.blink(1.26)
      } else {
        const rub=a.hold(.675,1.29), scrubbing=a.pulse(.82,1.34,3.71)
        a.far(rub,-.139,.078+.083*scrubbing,.194,.42)
        a.near(rub,-.113,.078-.083*scrubbing,.196,.41)
        a.look(rub,.31,.394)
      }
    }],
    // One pawn blocks the deal. The other checks both sides for a better bid.
    [['wait','lean','offer','doubt'], a=>{
      if(a.lead) {
        a.far(a.hold(.227,1.104),.194,.146,.099,-.251)
        a.look(a.set(1.221),.746,.373)
      } else {
        const peek=a.hit(.623,.227)-a.hit(1.06,.205)
        a.sway(.159*peek)
        a.p.headYaw+=a.s*.364*peek
        a.both(a.set(1.12),-.054,.102+.042*a.pulse(1.234,1.442,5.912),.166,-1.027)
      }
    }],
  ],
  mirror:[
    // Down into the splits. The other pawn checks an imaginary watch.
    [['strut','down','fold','heave'], a=>{
      if(a.lead) {
        const split=a.set(.361,.46)
        a.p.stretch-=split*(.281-.167*a.set(1.053))
        a.far(split,.123,-.112,.037,-1.27)
        a.near(split,-.026,-.093,.05,-1.245)
        a.p.stretch+=.054*a.hit(1.35)
      } else {
        const watch=a.hold(.638,1.308)
        a.near(watch,-.125,.091,.199,1.039,'fist')
        a.look(watch,.484,.587)
      }
    }],
    // Strike a pose. Keep it as the partner walks a finger around the mirror.
    [['star','laugh','tease','doubt'], a=>{
      if(a.lead) {
        a.look(a.hold(.328,1.063),.103,-.018)
        a.p.headRoll+=a.s*.167*a.set(1.236)
      } else {
        a.far(a.hold(.235,.87),-.109,.134,.241,.72,'fist')
        a.p.stretch-=.065*(a.hit(.52)+a.hit(1.15))
        const sweep=a.set(1.159,.332)
        a.far(a.set(1.053),.11-.19*sweep,.231+.109*Math.sin(Math.PI*sweep),.155,-1.2+1.985*sweep,'point')
      }
    }],
    // Whose left? A third direction seems to present itself.
    [['single','lost','two','squint'], a=>{
      if(a.lead) {
        a.far(a.hold(.234,.934),.145,.136,.091,-1.278,'point')
        a.look(a.hold(.21,.842),-.658,.077)
        a.look(a.set(1.362),.315,-.356)
      } else {
        const other=a.set(1.194,.196)
        a.far(a.set(.911),.114,.11+.099*a.hit(1.15),.119,-1.17,'point')
        a.near(other,-.067,.165+.078*a.hit(1.39),.127,-1.19,'point')
        a.look(a.set(.963),-.56+1.416*other,.037)
      }
    }],
    // Abort the jump as the survivor wrings out the last two drops.
    [['bounce','fold','pack','small'], a=>{
      if(a.lead) {
        a.p.lift=0
        a.p.stretch-=.257*a.hold(.384,.9)
        a.look(a.set(.743),.604,.42)
        a.both(a.set(.679),-.057,.032,.176,.278,'fist')
      } else {
        const twist=a.hit(1.13)-a.hit(1.45)
        a.far(a.set(.792),-.114,.044+.052*twist,.169,.988*twist,'fist')
        a.near(a.set(.792),-.112,.035-.056*twist,.188,-.968*twist,'fist')
        a.p.stretch-=.062*Math.abs(twist)
      }
    }],
    // An echo gets halfway through the second shake and arrests its own fist.
    [['nope','ear','gasp','fold'], a=>{
      const shake=a.lead?a.hit(.44)+a.hit(.65):a.hit(1.15)
      const ready=a.lead?a.hold(.193,.841):a.hold(.883,1.271)
      a.far(ready,.059,.226+.11*shake,.079,-.33+.68*shake,'fist')
      a.sway(.067*shake)
      if(!a.lead) {
        const stop=a.set(1.183,.137)
        a.far(stop,-.151,.118,.211,-.25,'fist')
        a.near(stop,-.123,.026,.217,.856)
        a.look(stop,.102,.394)
        a.blink(1.32)
      }
    }],
    // A living frame. B fogs it, wipes it and passes the cloth back.
    [['grin','lean','offer','slump'], a=>{
      if(a.lead) {
        a.both(a.hold(.227,1.053),.037,.287,.084,-.047)
        a.look(a.set(1.003),.633,.14+.18*a.pulse(1.043,1.443,2.817))
      } else {
        const fog=a.hold(.568,.83)
        if(fog>.48)a.p.face='kiss'
        a.p.pitch+=.132*fog
        const wipe=a.pulse(1.001,1.49,2.985)
        a.near(a.hold(.935,1.42),-.064,.182+.154*wipe,.201,-.325*wipe)
      }
    }],
  ],
} as const satisfies Scenes<'twins'|'chain'|'mirror'>
