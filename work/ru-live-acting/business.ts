import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, glove, hand, opposite, ramp, wave } from '../choreography/motion'
import { place } from '../ru-acting/business'
import type { Context } from './scenes'

/**
 * Shared clock for cause and effect. Actor numbers refer to the casting, even
 * if the second character speaks first. One action can cross the line break.
 */
export function business(key: Context, exchange: number, a: boolean, p: Pose, s: Side, t: number) {
  const o = opposite(s)
  const stress = (at: number, span=.137) => accent(t,at-span,at,at+span)
  const hold = (start: number, end: number) => beat(t,start,start+.191,end,end+.19)
  const settle = (start: number) => ramp(t,start,start+.207)
  const look = (w: number, tilt: number, nod: number) => {
    p.headYaw += s * tilt * w
    p.headPitch += nod * w
  }
  const sway = (w: number) => {
    p.roll += s * w
    p.headRoll += s * .61 * w
  }
  const hop = (start: number, height=.083, duration=.202) => {
    const u = arc(t,start,start+duration)
    p.lift += u*height
    p.stretch += .035*u-.082*stress(start+duration,.093)
    p.headPitch -= .082*u
  }
  const headShake = (start:number) => look(hold(start,start+.19)*wave(t-start,4), .39,0)
  const flash = (at:number) => blink(p,stress(at,.067))
  switch (key) {
    case 'castle':
      if (exchange===0) {
        // Test the weight of the pillow. The rook follows the sinking crown.
        if (a) {
          const test = hold(.56,1.23)
          place(p,o,test,-.081,.145,.15,-.812)
          place(p,s,test,-.131,.123,.173,-.968)
          p.stretch += test*.039*wave(t,3.05)
        } else look(stress(1.08,.341),.142,.34)
      }
      if (exchange===1) {
        // Kick, then a distinctly late recoil.
        if (a) { sway(.051*stress(1.28)); flash(1.331) }
        else sway(.132*stress(1.43))
      }
      if (exchange===4) {
        if (a) {
          hop(.135,.046)
          hop(.347,.057)
          sway(.127*(stress(.222)-stress(.459)))
          // Victory pose for the photo, then blink at the flash.
          flash(1.477)
        } else {
          const hunt = hold(.742,1.01)
          for(const h of [s,o]) place(p,h,hunt,-.037,-.027,.148,.237,'fist')
          look(hunt,-.492,.304)
          const click = stress(1.468,.079)
          hand(p,o,click,0,-.065,.016,.21)
        }
      }
      if (exchange===5) {
        const pant = hold(.747,1.39)*wave(t,3.25)
        if (a) { p.stretch += .061*pant; p.pitch -= .086*pant }
        else look(pant,0,-.094)
      }
      if (exchange===6) {
        if (a) look(stress(1.19,.257),.092,-.381)
        else {
          const arch=hold(.36,.894)
          place(p,o,arch,-.023,.481,.037,.924)
          look(arch,.082,-.208)
        }
      }
      break
    case 'shuffle':
      if (exchange===0 || exchange===4) {
        const glance = hold(a?.681:.77,a?.951:1.083)
        p.yaw -= s*.411*glance
        look(glance,-.931,.035)
        flash(a?1.045:1.114)
      }
      if (exchange===3) {
        // A moving crown spoils the height measurement three times.
        const high=stress(.372)+stress(.837)+stress(1.259)
        if(a) {p.stretch += .081*high; hand(p,o,high,-.084,.139,0,.264)}
        else {look(high,.089,-.219); hand(p,o,high,0,.09,0,.114)}
      }
      if (exchange===5) {
        // Rattle the dice. Both watch a long, improbable roll.
        if(!a) hand(p,o,hold(.396,.905)*wave(t,5.46),.057,.069,0,.393)
        const follow = ramp(t,.923,1.338)
        look(follow, a?-.612:.381,.224)
        p.headPitch -= .087*(stress(1.184,.089)+stress(1.343,.074))
      }
      if (exchange===6 && a) headShake(1.12)
      break
    case 'pass':
      if (exchange===0) {
        if(a) look(hold(.774,1.204),.052,.37)
        else {p.stretch += .157*settle(1.18); sway(.109*stress(1.23))}
      }
      if (exchange===1 || exchange===5) {
        const brake=stress(.859,.231)
        if(a) place(p,s,brake,-.098,.194,.157,-.036)
        else { p.pitch -= .241*brake; sway(.139*brake); flash(.94) }
      }
      if (exchange===4 || exchange===6 || exchange===7) {
        // One invisible button stretches to the limit, then snaps back.
        const pull = hold(.392,.968)
        const snap = stress(1.257,.183)
        place(p,s,pull,-.079,.071,.192,-.01,'fist')
        p.pitch -= .16*pull
        sway((a?1:-1) * .056 * pull)
        if (!a) { hop(1.119,.146,.261); flash(1.23); p.pitch += .141*snap }
        else {p.stretch -= .084*snap; look(snap,.073,-.182)}
      }
      break
    case 'near':
      if (exchange===0) {
        // Tuck the boots out of sight when the other pawn sizes them up.
        if (a) {hop(.796,.059,.267); p.stretch -= .103*hold(.55,.829)}
        else look(stress(.942,.23),.136,-.195)
      }
      if (exchange===1) {
        if (!a) {
          const jar=hold(.892,1.325)
          place(p,o,jar,-.105,.011,.157,-1.197)
          place(p,s,jar,-.145,.274,.097,1.182)
        } else look(hold(.631,1.041),-.612,-.07)
      }
      if (exchange===2 && a) {
        // Check both hands, then hide them.
        const behind = hold(.267,.949)
        for(const h of [o,s]) place(p,h,behind,-.087,-.018,-.273,.537,'fist')
      }
      if (exchange===3) {
        const gust = stress(.496,.219)+stress(.949,.192)
        if(a) {p.pitch += .054*gust; blink(p,stress(1.406))}
        else {p.pitch -= .143*gust; sway(.116*gust); flash(.529); flash(.975)}
      }
      if (exchange===7) {
        if (!a) { p.stretch += .047*stress(.813); hand(p,o,hold(.341,.796),0,.151,.04,.392) }
        else look(hold(1.054,1.307),-.696,.263)
      }
      break
    case 'mock':
      if(exchange===0 || exchange===3 || exchange===6 || exchange===7) {
        // The original catches up to the impersonation, then changes the move.
        const echo=hold(a?.064:.313,a?.547:.841)
        sway(.123*echo)
        place(p,o,echo,.124,.319,.057,-.811)
        look(echo,-.105,-.085)
      }
      if(exchange===1 || exchange===2) {
        const sneak=hold(a?.824:.924,1.152)
        look(sneak,-1.059,.017)
        p.yaw -= s*.26*sneak
        if(a) flash(1.288)
      }
      if(exchange===5) {
        const interrupt=stress(1.264,.195)
        if(a) {p.stretch-=.094*interrupt; flash(1.311)}
        else {p.stretch+=.081*interrupt; hand(p,o,interrupt,.047,.089,.044,-.28)}
      }
      break
    case 'rude':
      if(a) {
        // The implicated hand vanishes behind the pawn, or tries to.
        if (exchange===0||exchange===1||exchange===2||exchange===6||exchange===8) {
          const vanish=settle(exchange===2?.784:1.153)
          place(p,o,vanish,-.151,-.053,-.23,.516,'fist')
        }
        if (exchange===3) hand(p,o,stress(1.339),.074,.104,0,.147)
        if (exchange===7) {
          const keys=hold(.988,1.334)*wave(t,5.7)
          hand(p,s,keys,0,.086,.061,.136)
          hand(p,o,-keys,0,.086,.061,.136)
        }
      } else {
        const inspect=hold(.381,.766)
        look(inspect,.128,.179)
        if(exchange===5) look(hold(.513,.886),0,-.288)
        if(exchange===4) flash(1.294)
      }
      break
    case 'deliver':
      if(exchange===1) {
        // Smooth a final strip of wallpaper from top to bottom.
        if(a) {
          const smooth=hold(.582,1.295)
          place(p,o,smooth,.08,.367-.398*ramp(t,.823,1.21),.131,-.27)
          look(smooth,-.708,-.161+.498*ramp(t,.823,1.21))
        } else look(hold(.968,1.217),0,.242)
      }
      if(exchange===3) {
        if(a) {p.stretch-=.077*stress(.462); hand(p,o,hold(.38,1.343),.119,-.066,.042,-.024,'fist')}
        else sway(.137*stress(.868))
      }
      if(exchange===4) {
        if (a) {p.lift+=.142*arc(t,.053,.474); p.stretch-=.096*stress(.506,.123)}
        else {look(hold(.024,.39),.132,-.087); p.stretch-=.126*stress(.548)}
      }
      if(exchange===5) {
        if (a) { hand(p,o,hold(.405,.875),.074,.179,.012,-.236); flash(1.217) }
        else look(stress(.817,.312),.074,.219)
      }
      break
    case 'check':
      if (exchange===0 || exchange===1) {
        // One word. Two fingers. The king asks for fractions.
        if(a) {
          const tuck=hold(.035,.349)
          place(p,s,tuck,-.083,.023,.131,.591,'fist')
          hand(p,o,stress(.488),.027,.069,0,-.418)
          if(exchange===1) blink(p,stress(1.379,.153))
        } else {
          const split=stress(1.265,.188)
          if(exchange===1) {
            place(p,o,split,-.046,.184,.159,.024,'point')
            place(p,s,split,-.095,.143,.151,-.161,'point')
          }
          p.stretch -= .084*stress(.512)
        }
      }
      if (exchange===2) {
        if (!a) {
          const search=hold(.509,1.302)
          look(search,-.389+.371*wave(t,2.3),.242)
          for(const h of [o,s]) place(p,h,search,-.045,.087+h*s*.132*wave(t,3.5),.143,.148,'fist')
        } else look(stress(.933,.219),.124,.172)
      }
      if(exchange===4) {
        // A portrait slowly comes off its hook.
        const track = ramp(t,.484,1.32)
        look(hold(.265,1.24),-.414,-.321+.486*track)
        if(!a) {sway(.094*track); flash(.544)}
        else hand(p,o,hold(.327,.923),0,.081-.125*track,0,-.091)
      }
      if(exchange===6&&!a) {
        const surrender=hold(.834,1.097)
        place(p,o,surrender,.079,.372,.081,-.134)
        place(p,s,surrender,-.063,.382,.069,.212)
        headShake(1.112)
      }
      if(exchange===7) {
        if(a) look(hold(.495,1.256),-.768,-.062)
        else {hop(1.247,.112,.23); flash(1.324)}
      }
      break
    case 'mate':
      if (exchange===0) {
        const shake=hold(.267,.993)
        const pulse=wave(t,3.68)
        place(p,s,shake,-.042,.059+.096*pulse,.134,-.361,'fist')
        p.stretch += .055*pulse*shake
        if(!a) flash(.728)
      }
      if (exchange===1) {
        const crown=hold(.534,1.309)
        if(a) {
          place(p,o,crown,.076,.335,.047,-.113,'point')
          look(crown,.111,-.238)
        } else {
          place(p,o,crown,-.036,.393,.131,.859)
          look(crown,-.206,-.206)
        }
      }
      if (exchange===2&&!a) {
        const rewind = hold(1.021,1.327)
        hand(p,o,rewind,.091*wave(t,2.6),.129*wave(t,2.6,.25),.062,.298)
      }
      if (exchange===3) {
        if(!a) {place(p,s,settle(1.303),-.11,.261,.192,.279); flash(1.458)}
        else hand(p,o,stress(1.456,.089),.012,-.072,.014,.056)
      }
      if (exchange===6) {
        // A king on the verge of lifting the whole board. Hold it!
        const lift = hold(.692,1.109)
        if(!a) {
          for(const h of [o,s]) place(p,h,lift,-.04,-.087+.258*ramp(t,.74,1.024),.141,-1.119)
          p.stretch+=.119*lift
          p.headPitch-=.167*lift
        } else {p.pitch-=.109*lift; blink(p,stress(1.04))}
      }
      if (exchange===8&&a) {
        for (const h of [s,o]) place(p,h,settle(1.201),-.023,.297,.018,.142)
        blink(p,settle(1.317))
      }
      break
    case 'repetition':
      if(exchange===0 || exchange===2 || exchange===5) {
        // Without moving the bases, each tries to lead the other on a walk.
        const walk=hold(.503,1.248)
        const step=wave(t,2.894,a?0:.31)*walk
        sway(.104*step)
        p.yaw -= s*walk*(a?.651:.362)
        look(walk,-.514,.071)
      }
      if(exchange===1) {
        const coin=arc(t,.307,.938)
        look(coin,a?.038:-.061,-.383)
        if(a) {p.stretch -=.079*stress(.943); flash(1.041)}
        else hand(p,o,coin,.064,.116,0,.194)
      }
      if(exchange===3&&!a) {
        const split=hold(.783,1.182)
        place(p,o,split,.063,.358-.342*ramp(t,.927,1.143),.067,.214,'fist')
        look(split,.068,.288)
      }
      if(exchange===4) {
        // A bad group photo twice. The second king closes his eyes in turn.
        const shut = a ? hold(.332,.731) : settle(1.19)
        blink(p,shut)
        if (a) {
          look(hold(.216,.712),-.331,-.071)
          p.blink = Math.max(shut,p.blink*(1-ramp(t,.742,1.008)))
        } else {
          const pose=hold(.283,.913)
          p.yaw-=s*.246*pose
          hand(p,o,stress(.542,.062),0,-.047,.01,.131)
        }
      }
      if(exchange===7) {
        const rope=hold(.519,1.009)
        sway(rope*(a?-.056:.093))
        if(a) {hop(.867,.09,.179); flash(1.248)}
      }
      break
    case 'draw':
      if(exchange===0) {
        const chew=hold(.795,1.244)
        if(!a) {p.headPitch+=chew*.103*wave(t,4.3); p.stretch+=chew*.053*wave(t,4.3)}
        else look(chew,.107,.182)
      }
      if(exchange===1) {
        const part=settle(1.189)
        p.yaw -= s*.491*part
        look(part,-.474,-.038)
      }
      if(exchange===2) {
        if(!a) {
          const sip=hold(.781,1.347)
          place(p,o,sip,-.139,.119+.084*ramp(t,1.021,1.194),.194,.778,'fist')
          blink(p,stress(1.228,.152))
        } else look(stress(1.282,.282),.162,.212)
      }
      if(exchange===3) {
        // The attempted hug stops just short of the forbidden square.
        const halt=stress(.886,.233)
        p.pitch-=.137*halt
        sway(.133*halt)
        flash(.899)
      }
      if(exchange===4) {
        const encore=hold(.722,1.334)
        const pulse=wave(t,2.8,a?.25:.75)
        p.stretch+=.053*pulse*encore
        if(a) flash(1.244)
      }
      if(exchange===6&&!a) look(hold(.374,.99),.061,.291)
      break
    case 'promotion':
      if(exchange===0) {
        const sweep=hold(.819,1.335)*wave(t,2.17)
        if(!a) {hand(p,o,sweep,.078,.085,.054,.71); sway(.088*sweep)}
        else look(sweep,-.396,.041)
      }
      if(exchange===2) {
        const love=settle(1.23)
        if(a) {place(p,o,love,-.126,.092,.151,.676,'fist'); flash(1.354)}
        else {sway(-.041*love); flash(1.47)}
      }
      if(exchange===3) {
        // Try one foot, try the other, decide against moving either.
        const steps=stress(.548)+stress(.972)-stress(1.275)
        if(a) {sway(.181*steps); p.headPitch+=.15*steps}
        else look(steps,.113,.091)
      }
      if(exchange===5) {
        const tag=hold(.709,1.18)
        if(a) {p.yaw -=.438*s*tag; look(tag,-.816,.296)}
        else place(p,o,tag,.069,.251,.099,-.19,'point')
      }
      if(exchange===6 && a) {
        const bend=settle(1.114)
        p.stretch-=.099*bend
        look(bend,.101,.223)
      }
      break
    case 'fork':
      if(exchange===0) {
        const six=stress(.859)+stress(1.181)+stress(1.403)
        if(a) p.stretch-=.106*six
        else look(six,.138,-.16)
      }
      if(exchange===1&&!a) {
        const call=hold(.754,1.324)
        p.yaw-=s*.628*call
        look(call,-.713,.041)
      }
      if(exchange===2 || exchange===4 || exchange===6) {
        const targets=hold(.558,1.219)
        const switchAim=targets*wave(t,1.724,a?0:-.233)
        look(switchAim,.367,.032)
        if(a) {
          hand(p,o,switchAim,.026,.134,.013,.367)
          hand(p,s,-switchAim,.012,.096,.012,.227)
        }
      }
      if(exchange===5&&!a) {hop(.837,.066); hop(1.053,.081); hop(1.247,.056)}
      break
    case 'race':
      if(exchange===0 || exchange===3) {
        // Looking for the edge.
        const edge=hold(.58,1.199)
        look(edge,-.654,.299)
        p.yaw-=s*.164*edge
        if(a) p.pitch+=.072*edge
      }
      if(exchange===2) {
        if(a) {
          const change=ramp(t,.683,1.204)
          p.yaw += s*2*Math.PI*change
          p.stretch-=.128*Math.sin(change*Math.PI)
          // Draw in both elbows before turning through the other actor's line.
          const elbows = hold(.467,1.217)
          for (const h of [o,s]) place(p,h,elbows,-.127,.042,.105,.674,'fist')
        } else {look(stress(.926,.23),-.517,.066); flash(1.14)}
      }
      if(exchange===4) {
        const ribbon=hold(.608,1.205)
        sway(.092*ribbon)
        if(a) {p.pitch+=.084*ribbon; p.stretch-=.151*stress(1.271)}
        else {
          place(p,s,ribbon,-.104,.073,.133,.191,'fist')
          place(p,o,ribbon,.092,.093,.136,.104,'fist')
        }
      }
      if(exchange===6) {
        if(a) hop(1.116,.184,.341)
        else look(stress(1.29,.258),.06,-.247)
      }
      break
    case 'reversal':
      if(exchange===0||exchange===1) {
        const rev=hold(.689,1.324)
        const dash=wave(t,5.36)*rev
        if(a) {p.stretch+=.063*dash; sway(.074*dash)}
        else look(rev,.064,.216)
      }
      if(exchange===2) {
        const shout=stress(1.239,.212)
        if(a) p.stretch+=.091*shout
        else {sway(.169*shout); flash(1.227)}
      }
      if(exchange===3&&a) {
        const me=hold(.822,1.214)
        for(const h of [o,s]) place(p,h,me,-.113,.137,.134,.818,'point')
      }
      if(exchange===5) {
        const player = settle(a?.825:1.134)
        p.yaw-=s*.241*player
        look(player,a?-.248:-.577,a?.032:-.391)
      }
      if(exchange===6&&!a) { p.stretch-=.14*stress(1.34); flash(1.276) }
      break
    case 'home':
      if(exchange===0 || exchange===2) {
        const welcome=hold(.389,1.231)
        look(welcome,-.36,.289)
        if(a) sway(.089*welcome*wave(t,2.184))
      }
      if(exchange===1) {
        const loaf=hold(1.061,1.307)
        if(a) {place(p,o,loaf,.073,.082,.165,-.974); place(p,s,loaf,-.096,.129,.126,-1.207)}
        else {p.stretch+=.078*stress(1.29); flash(1.326)}
      }
      if(exchange===4) {
        // The new gym is already in use.
        const weights=stress(.393)+stress(.821)+stress(1.19)
        if(!a) {
          for(const h of [o,s]) place(p,h,hold(.358,1.313),h===o?.094:-.051,.012+.277*weights,.097,.147,'fist')
          p.stretch-=.059*weights
        } else look(weights,.13,-.134)
      }
      if(exchange===5 || exchange===8) {
        const turn=hold(.331,1.114)
        if(a) place(p,o,turn,-.065,.067,.216,1.162*wave(t,2.76),'fist')
        else look(turn,.107,.148)
      }
      if(exchange===7) {
        const smile=hold(.336,1.088)
        look(smile,-.384,-.037)
        flash(a?.531:1.066)
      }
      break
  }
  // Keep the shoulder closest to the partner within its mark. Folded hands
  // already inside the chest line need no extra inward adjustment.
  const inner=glove(p,s)
  inner.x -= s*.045*ramp(s*inner.x,-.123,-.013)
}
