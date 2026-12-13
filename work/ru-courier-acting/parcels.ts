import type { Scenes } from './actor'

export const parcels = {
  // Same order as deliver. Visitors can be any of the five dropped roles.
  deliverAgain:[
    [['quiz','doubt','peek','down'], a=>{
      if(a.lead) {
        const rim=a.set(.239,.451)*Math.PI*2
        a.far(a.hold(.111,.789),-.018+.123*Math.cos(rim),.169+.106*Math.sin(rim),.156,-.233,'point')
        a.near(a.hold(.14,.8),-.088,.023,.147,-.816)
        a.look(a.hold(.177,.791),.084,.304)
        a.blink(1.34)
      } else {
        const wobble=a.pulse(1.002,1.277,5.173)
        a.both(a.set(.762),-.078,.143+.083*wobble,.168,-.174,'fist')
        a.sway(.102*wobble-.117*a.set(1.263))
        a.p.stretch+=.14*a.set(1.309)
      }
    }],
    [['hunt','gaze','bite','gasp'], a=>{
      if(a.lead) {
        // This time K smooths the last strip of wallpaper.
        const smooth=a.hold(.113,.797), down=a.set(.248,.372)
        a.far(smooth,.08,.367-.398*down,.131,-.27)
        a.look(smooth,-.708,-.161+.498*down)
        a.blink(1.49)
      } else {
        const crunch=a.hit(1.31,.094)+a.hit(1.49,.094)
        a.far(a.set(.947),-.017-.121*crunch,.103+.093*crunch,.212,.341,'fist')
        a.p.headPitch+=.195*crunch
        a.p.stretch-=.068*crunch
      }
    }],
    [['call','duck','wave','stare'], a=>{
      if(a.lead) {
        a.near(a.hold(.07,.747),-.069,.217,.174,-.464+.911*(a.hit(.316)+a.hit(.54)))
        a.look(a.hold(.307,.898),.604,.291-.63*a.hit(.656,.137))
        a.blink(1.49)
      } else {
        a.p.stretch+=.21*a.set(.358,.225)
        a.near(a.hold(.091,.519),-.093,.213,.174,.121)
        a.hop(.518,.197,.202)
        const wave=a.pulse(.886,1.386,3.44)
        a.far(a.set(.732),.087+.088*wave,.358,.076,-.327+.741*wave)
        a.look(a.set(.902),-.893,-.118)
      }
    }],
    [['pack','pillow','hush','peek'], a=>{
      if(a.lead) {
        const latch=a.set(.335,.175)
        a.far(a.hold(.135,.867),-.122+.129*latch,.036+.162*latch,.166,-.311,'fist')
        a.look(a.hold(.257,1.438),.302,.511)
        a.blink(1.18)
      } else {
        a.p.stretch+=.077*(a.hit(.706)+a.hit(.89))
        a.near(a.hold(.814,1.252),-.053,.209-.231*a.set(.956,.224),.123,-1.215)
        a.p.headPitch+=.149*a.hit(1.18)
      }
    }],
    [['catch','sky','gasp','doubt'], a=>{
      const pinch=a.hold(.497,1.128,.183)
      if(a.lead) {
        a.near(pinch,-.037,.227,.127,-.14,'fist')
        a.look(a.hold(.14,.653),.549,-.243+.381*a.set(.47))
        a.blink(.68)
      } else {
        a.hop(.151,.186,.529)
        a.p.lift+=.093*pinch
        a.p.pitch-=.237*pinch
        a.blink(.68,.164)
        a.both(a.set(.723),-.126,.192,.212,.379,'fist')
      }
    }],
    [['offer','ear','run','lost'], a=>{
      if(a.lead) {
        const shake=a.hit(.49,.078)-a.hit(.554,.071)+a.hit(.654,.094)
        a.far(a.hold(.178,.895),.099,.234+.061*shake,.133,-.287+.328*shake,'fist')
        a.look(a.set(1.224),.791,.313)
        a.blink(1.49)
      } else {
        const climb=a.hop(1.16,.169,.33)
        a.p.yaw-=a.s*1.013*a.set(.76,.36)
        a.both(a.hold(.86,1.386),.006,.239-.271*climb,.141,-1.167)
        a.sway(.094*climb)
      }
    }],
    [['quiz','ear','tug','catch'], a=>{
      if(a.lead) {
        a.look(a.hold(.308,1.33),.871,.282+.117*a.hit(.723))
        a.near(a.set(1.114),-.041,.173,.136,-.35)
        a.blink(1.46)
      } else {
        const reel=a.set(1.007,.393)*Math.PI*4
        a.far(a.hold(.872,1.374),-.074+.072*Math.cos(reel),.117+.087*Math.sin(reel),.168,-.129,'fist')
        a.near(a.set(.658),-.103,.159,.171,.372,'fist')
        const pull=a.set(1.181,.279)
        a.p.yaw-=a.s*.921*pull
        a.p.pitch+=.255*pull
        a.look(pull,-.736,.223)
      }
    }],
    [['ear','gaze','tease','small'], a=>{
      if(a.lead) {
        const belly=a.set(.896,.344)
        a.far(a.set(.176),.018-.147*belly,.294-.297*belly,.097+.076*belly,.132+.775*belly)
        a.p.stretch+=.065*a.pulse(1.104,1.341,6.486)
        a.look(belly,.077,.518)
        a.blink(1.36)
      } else {
        a.look(a.hold(.216,.844),-.732,-.211)
        a.near(a.set(.941),-.047,.038,.124,-1.783,'point')
        a.look(a.set(.929),.637,.369)
      }
    }],
  ],
  // Back in a pawn's body. The mannerisms survive any promotion.
  crownBack:[
    [['wait','strut','shrug','fold'], a=>{
      if(a.lead) {
        a.near(a.hold(.28,.863),-.042,.236,.128,-.127)
        a.blink(.75)
      } else {
        for(const at of [.312,.533,.75])a.hop(at-.137,.058,.137)
        a.p.pitch-=.201*a.hold(.243,.654)
        a.both(a.hold(.49,.782),.014,.214,.115,-.539)
        a.look(a.set(1.158),-.431,.401)
      }
    }],
    [['strut','vow','scold','small'], a=>{
      const at=a.lead?1.383:.393
      a.far(a.hold(at-.194,at+.163),.026,.309,.119,.841)
      a.p.headPitch+=.133*a.hit(at+.031)
      if(a.lead)a.blink(1.111)
      else a.near(a.set(1.03),-.071,.223,.114,-.898,'point')
    }],
    [['measure','down','stretch','doubt'], a=>{
      if(a.lead) {
        a.far(a.hold(.091,.897),.038,.127+.344*a.set(.263),.087,-1.213)
        a.look(a.set(1.014),.608,-.249)
        a.blink(1.472)
      } else {
        const reach=a.hit(1.326,.098)+a.hit(1.472,.095)
        a.far(a.set(.857),.074,.422+.118*reach,.089,.089)
        a.near(a.hold(.75,1.024),-.063,.153,.19,-.571)
        a.p.stretch+=.103*reach
        a.sway(.081*a.hit(1.287))
        a.hop(1.131,.13,.341)
      }
    }],
    [['offer','down','fold','stare'], a=>{
      if(a.lead) {
        const cut=a.set(.375,.244)
        a.near(a.hold(.084,1.143),-.073,.278-.263*cut,.168,-1.194)
        a.look(a.hold(.149,1.041),.347,.076+.344*cut)
        a.blink(1.29)
      } else {
        const shut=a.set(1.097,.193)
        a.both(a.hold(.852,1.298),.007-.158*shut,.111,.169,-.517)
        a.near(a.set(1.325),-.063,.014,.151,-1.201)
      }
    }],
    [['single','strut','pillow','gasp'], a=>{
      if(a.lead) {
        const ladder=a.set(.276,.102)+a.set(.387,.102)+a.set(.498,.102)
        a.far(a.hold(.09,.894),.086,.023+.138*ladder,.095,-1.053,'point')
        a.look(a.hold(.162,.965),-.321,.292-.226*ladder)
        a.blink(1.396)
      } else {
        a.p.lift+=.176*a.hold(.341,1.134,.288)
        a.p.pitch-=.263*a.set(.917,.338)
        a.both(a.set(.974),.004,.296,.086,.092)
        a.p.stretch-=.085*a.hit(1.396)
      }
    }],
    [['measure','ear','call','gasp'], a=>{
      if(a.lead) {
        a.far(a.hold(.117,.782),.033,.476-.224*a.set(.386),.094,-1.16)
        const roar=a.hit(1.538,.121)
        a.p.stretch+=.114*a.hit(1.389)-.109*roar
        a.p.pitch+=.177*roar
        a.both(a.set(1.283),.019,.126,.105,-.74,'fist')
        a.blink(1.555)
      } else {
        a.near(a.set(.932),-.04,.257,.1,-.856,'point')
        a.sway(.124*a.hit(1.555))
        a.blink(1.555)
        a.hop(1.503,.08,.129)
      }
    }],
  ],
} as const satisfies Scenes<'deliverAgain'|'crownBack'>
