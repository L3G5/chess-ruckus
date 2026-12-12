import type { Scenes } from './actor'

export const minor = {
  rim:[
    // Track the shoe below the ledge. A single late ping.
    [['down','hunt','shrug','gasp'], a=>{
      const fall=a.set(a.lead?.359:.225,.932)
      a.look(a.hold(.166,1.43),a.lead?.846:-.654,.101+.498*fall)
      if(!a.lead) a.far(a.hold(.259,1.266),.124,.23-.29*fall,.058,-.635-1.654*fall,'point')
      a.p.headPitch+=.146*a.hit(1.55,.076)
      a.blink(1.564)
    }],
    // The king calls a cat across the border. Something answers.
    [['peek','ear','call','recoil'], a=>{
      if(a.lead) {
        const ledge=a.hold(.185,1.102)
        a.sway(.154*ledge)
        a.look(ledge,-.736,.427)
        a.blink(1.271)
      } else {
        const call=a.hold(.776,1.212)
        a.look(call,.815,.217)
        a.far(call,-.086,.171,.187,.12)
        a.sway(.118*a.hit(1.41))
      }
    }],
    // Ten more yards of left. The king leans hard on the brakes.
    [['push','recoil','scold','duck'], a=>{
      a.sway(.081*a.set(1.026))
      if(a.lead) {
        const stop=a.hold(.223,.54,.105)
        a.p.pitch-=.23*stop
        a.both(stop,-.04,.221,.166,-.036)
        a.sway(.122*a.hit(.559))
      } else {
        const left=a.pulse(.957,1.407,2.58)
        a.far(a.set(.843),.134,.19+.141*left,.058,-1.051+.517*left)
        a.look(a.set(1.057),-.741,.012)
      }
    }],
    // The wind machine runs out of breath.
    [['strut','lean','slump','lost'], a=>{
      const wind=a.hold(.166,.842,.282)
      if(a.lead) {
        const toss=a.pulse(.228,1.071,2.32)
        a.sway(.117*toss)
        a.near(a.set(1.139),-.092,.073,.184,.138,'fist')
        a.p.headPitch-=.117*wind
        a.far(wind,.026,.314+.112*toss,.08,-.299)
      } else {
        if(wind>.31)a.p.face='kiss'
        a.p.stretch+=.076*wind
        a.p.pitch+=.072*wind
        a.blink(1.142,.148)
      }
    }],
    // Reel in the sugar. The fisherman eats the bait.
    [['squint','down','mug','stare'], a=>{
      if(a.lead) a.look(a.hold(.16,1.434),.853,.567-.388*a.set(.878,.523))
      else {
        const reel=a.hold(.551,1.152), phase=(a.t-.834)*24
        a.far(reel,.021,.075+.089*Math.cos(phase),.134+.087*Math.sin(phase),-.076,'fist')
        a.near(reel,-.075,.095,.146,0,'fist')
        a.p.headPitch+=.14*a.hit(1.46)
        a.blink(1.46)
      }
    }],
    // Spanning the horizon. A missing slipper calls for a foot inspection.
    [['star','gaze','floor','hunt'], a=>{
      if(a.lead) {
        const horizon=a.hold(.187,.873)
        a.far(horizon,.183,.206,.034,-.892)
        a.look(horizon,.32-.994*a.set(.315,.461),-.212)
        a.look(a.set(1.322),-.458,.526)
      } else {
        a.hop(1.124,.074,.196)
        a.sway(.184*a.hold(.987,1.278))
        a.far(a.set(1.061),.103,.017,.124,-2.453,'point')
      }
    }],
  ],
  stable:[
    // B nods off halfway through returning the salute.
    [['vow','ear','pillow','doubt'], a=>{
      const salute=a.lead?a.hold(.188,.889):a.hold(.754,1.071)
      a.far(salute,.026,.374,.146,.836)
      if(a.lead) a.look(a.set(1.184),.854,.21)
      else {
        a.p.headPitch+=.219*a.hit(1.38,.181)
        a.p.stretch-=.07*a.hit(1.44,.198)
      }
    }],
    // No visitors. The apple itself may pass.
    [['wait','lean','bite','fold'], a=>{
      if(a.lead) {
        const guard=a.hold(.229,.852)
        a.far(guard,.168,.102,.094,-.135)
        a.near(guard,-.04,.184,.073,-.162)
        a.look(a.hold(.763,1.352),.692,.259)
      } else {
        const fruit=a.set(.503), sniff=a.hit(.962,.143), bite=a.hit(1.42,.132)
        a.far(fruit,-.084,.054+.104*(bite+sniff),.219,.674,'fist')
        a.look(fruit,.027,.352+.227*bite)
        a.blink(1.42)
      }
    }],
    // One demonstration. Three increasingly deep clops.
    [['single','down','small','gasp'], a=>{
      if(a.lead) {
        a.hop(.229,.086,.231)
        a.look(a.set(.611),.82,.588)
      } else {
        a.hop(.69,.076,.18)
        a.hop(.88,.059,.15)
        a.hop(1.04,.032,.13)
        a.p.stretch-=.074*a.set(.893,.371)
        a.look(a.set(.617),-.024,.54)
      }
    }],
    // Try to reach your own tail before returning to the other braid.
    [['tug','doubt','pack','aside'], a=>{
      const back=a.lead?a.hold(.154,.545,.241):a.hold(.421,.774,.229)
      a.far(back,-.075,.011,-.195,.6,'fist')
      a.p.yaw-=a.s*.661*back
      a.look(back,-1.079,.352)
      if(!a.lead) {
        const plait=a.hit(1.19)-a.hit(1.45)
        a.far(a.set(.967),-.122,.051+.082*plait,.191,.651*plait,'fist')
        a.near(a.set(.967),-.108,.051-.081*plait,.194,-.625*plait,'fist')
      }
    }],
    // An approaching cart makes a pair of volunteers vanish.
    [['heave','hunt','hush','duck'], a=>{
      const cart=a.set(a.lead?.925:.618)
      a.look(cart,a.lead?-.587:.686,-.217)
      a.sway(.071*cart)
      a.near(cart,-.074,.033,.104,.713,'fist')
      if(a.lead) a.p.pitch+=.124*a.hit(.536,.228)
      else a.p.stretch-=.127*cart
      a.blink(a.lead?1.265:1.109)
    }],
    // Hold the nose before pointing the way to the bath.
    [['vow','sniff','floor','recoil'], a=>{
      if(a.lead) {
        const proud=a.hit(.345)+a.hit(.634)
        a.far(a.hold(.152,.827),-.092,.052,.298-.103*proud,.974,'fist')
        a.p.stretch+=.081*proud
        a.blink(1.352)
      } else {
        a.near(a.set(.648),-.131,.123,.207,.757,'fist')
        a.far(a.set(1.029),.138,.171-.109*a.set(1.159),.094,-1.745,'point')
        a.look(a.set(1.112),-.594,.30)
      }
    }],
  ],
  fianchetto:[
    // Pawn ducks. The bishop has already found an angle.
    [['small','lean','aside','lost'], a=>{
      if(a.lead) {
        a.p.stretch-=.123*a.hold(.44,.92)
        a.look(a.hold(.462,1.314),.761,-.36)
      } else {
        const diagonal=a.set(1.033,.284)
        a.sway(.184*diagonal)
        a.look(diagonal,-.514,.034)
        a.far(diagonal,.112,.253,.044,-.711,'point')
      }
    }],
    // Scan each window in turn. The witness alerts the house.
    [['hunt','squint','call','peek'], a=>{
      if(a.lead) {
        a.look(a.hold(.322,.92),.638-1.287*a.set(.426,.392),-.127)
        a.p.stretch-=.078*a.hit(1.45)
      } else {
        const call=a.set(.897,.224)
        a.p.yaw-=a.s*.595*call
        a.look(call,-.935,-.19)
        a.p.stretch+=.068*(a.hit(1.22)+a.hit(1.45))
      }
    }],
    // One overheated neck. An offer to warm the other side too.
    [['quiz','grin','offer','gasp'], a=>{
      if(a.lead) {
        const fan=a.pulse(.218,.784,3.812)
        a.far(a.hold(.184,.813),.075,.196+.076*fan,-.185,-.31+.493*fan)
        a.look(a.hold(.17,.625),-.409,.046)
        a.sway(.103*a.hit(1.371))
      } else {
        const puff=a.hold(1.031,1.308)
        a.both(puff,-.074,.153,.195,-.356)
        if(puff>.39) a.p.face='kiss'
        a.p.pitch+=.09*a.hit(1.28)
      }
    }],
    // Up and left. The bishop follows the directions a beat late.
    [['whisper','ear','laugh','doubt'], a=>{
      const slide=a.set(a.lead?.916:.854,.241)
      const left=a.set(a.lead?1.221:1.178)
      if(a.lead) {
        const scratch=a.hit(1.18)+a.hit(1.44)
        a.near(slide,-.06,.049+.185*slide-.117*scratch,.194,-.098-.255*left,'fist')
        a.look(slide,.693+.167*left,.29-.146*slide)
      } else {
        a.p.yaw-=a.s*1.126*slide
        a.p.pitch-=.091*slide
        a.sway(.161*left)
        a.p.blink=Math.max(a.p.blink,left)
      }
    }],
    // The secret ambush ends in a very public sneeze.
    [['ear','peek','sneeze','recoil'], a=>{
      if(a.lead) {
        const spy=a.hold(.292,.827)
        a.p.yaw-=a.s*.644*spy
        a.look(spy,-1.082,.072)
        a.blink(1.427)
      } else {
        a.p.headPitch-=.114*a.hit(.53)
        a.far(a.hold(.602,1.072),-.127,.162,.181,.015,'point')
        a.p.pitch+=.191*a.hit(1.39)-.14*a.hit(1.206)
        a.blink(1.392,.124)
      }
    }],
    // A mouse squeaks. Cover both ears in anticipation of a much louder squeak.
    [['wait','down','peek','flail'], a=>{
      if(a.lead) {
        a.look(a.hold(.646,1.116),-.259,.52)
        a.hop(1.181,.158,.254)
        a.blink(.828)
      } else {
        a.both(a.set(.813),.055,.324,-.044,-.162)
        a.p.stretch-=.102*a.hit(1.332)
        a.look(a.set(.691),.416,-.131)
        a.blink(1.327,.137)
      }
    }],
  ],
  pin:[
    // A first tentative flick turns into the royal fan.
    [['quiz','lean','star','strut'], a=>{
      if(a.lead) {
        a.far(a.hold(.237,.697),.018,.052,-.192,-.37+.884*a.hit(.48,.161))
        a.sway(.083*a.hit(.48,.16))
        a.look(a.set(1.194),-.419,.091)
      } else {
        const fan=a.pulse(.968,1.406,2.871)
        a.far(a.set(.872),.087,.299+.079*fan,.091,-.293+.77*fan)
        a.p.headRoll-=a.s*.102*fan
      }
    }],
    // The knight is rock solid. The crown behind him is not.
    [['gaze','strut','single','doubt'], a=>{
      const shake=a.pulse(1.106,1.453,7.712)
      if(a.lead) a.look(a.set(.837),.941,-.135+.058*shake)
      else {
        a.far(a.set(.963),.098,.336+.053*shake,-.082,-.71+.205*shake,'point')
        a.look(a.set(1.098),-.601,-.202)
      }
    }],
    // The windup never becomes a jump. Measure the king's prospects.
    [['quiz','squint','measure','small'], a=>{
      if(a.lead) {
        const wind=a.pulse(.219,.93,2.764)
        a.p.stretch+=.137*wind
        a.both(a.hold(.237,.982),.004,.028-.094*wind,.032,-.502,'fist')
      } else {
        a.look(a.hold(.621,1.044),.934,-.07)
        const small=a.set(1.122)
        a.far(small,.081,.116+.067*a.hit(1.393),.079,1.087)
        a.look(small,.125,.27)
      }
    }],
    // Count down the last five steps and check the wrist at the bell.
    [['quiz','run','count','recoil'], a=>{
      const strikes=[.33,.66,.97,1.15,1.31]
      for(const land of strikes) {
        if(a.lead) a.p.headPitch-=.134*a.hit(land-.071,.08)
        else a.hop(land-.142,land<1?.087:.047,.142)
      }
      if(!a.lead) {
        a.near(a.set(.757),-.105,.093,.178,.784,'fist')
        a.look(a.hold(.823,1.332),.518,.517)
        a.blink(1.442)
      }
    }],
    // Two fingers grow above the mitre. B loses the fight against laughter.
    [['hush','lean','two','laugh'], a=>{
      if(a.lead) {
        a.p.stretch+=.036*a.pulse(.374,1.094,6.513)
        a.look(a.hold(.933,1.241),.671,-.259)
      } else {
        a.far(a.set(.962,.218),.001,.549,.083,.026,'point')
        a.near(a.set(1.196,.214),-.024,.549,.084,.028,'point')
      }
    }],
    // Shape the model. The sitter would like a taste.
    [['wait','strut','mug','fold'], a=>{
      if(a.lead) {
        const press=a.hit(.43)+a.hit(.68)
        a.both(a.hold(.207,.777),-.041-.085*press,.124-.063*press,.174,-.159)
        a.both(a.hold(.774,1.123),.015,.269,.063,-.056)
      } else {
        a.look(a.hold(.353,.824),.113,-.161)
        if(a.hit(1.33)>.32)a.p.face='kiss'
        a.blink(1.33)
      }
    }],
  ],
  battery:[
    // Two eyes between them. The bishop takes the left one.
    [['two','doubt','quiz','stare'], a=>{
      if(a.lead) {
        a.both(a.hold(.201,.719),-.017,.293,.185,.54,'point')
        a.blink(.49)
        a.look(a.set(1.073),.768,.062)
      } else {
        a.near(a.set(.887),-.183,.411,.251,.217)
        a.look(a.set(1.039),.263,-.062)
        a.blink(1.17)
      }
    }],
    // A long breath down the line, then an emphatic hangup.
    [['single','ear','scold','small'], a=>{
      if(a.lead) {
        a.near(a.hold(.381,.983),-.066,.132,.19,-.138,'fist')
        a.p.pitch+=.102*a.hold(.433,.901)
        a.blink(1.369)
      } else {
        const hang=a.set(1.079,.264)
        a.far(a.hold(.197,1.319),.026+.097*hang,.298-.319*hang,.042+.083*hang,-.847*hang,'fist')
        a.look(a.hold(.846,1.246),-.379,.166+.202*hang)
      }
    }],
    // He steers. She poses. The horn settles the matter.
    [['star','tug','scold','recoil'], a=>{
      const steer=a.pulse(.511,1.316,2.105)
      a.sway((a.lead?.103:-.118)*steer)
      if(a.lead) a.blink(1.43)
      else {
        const horn=a.hit(1.43)
        a.far(a.set(.326),-.057,.144+.116*steer-.097*horn,.166+.063*horn,-.491*steer,'fist')
        a.near(a.set(.326),-.083,.144-.11*steer,.156,.472*steer,'fist')
        a.p.pitch+=.09*horn
      }
    }],
    // One, two, ONE.
    [['count','gaze','single','gasp'], a=>{
      if(a.lead) {
        const tap=a.hit(.37)+a.hit(.73)
        a.far(a.hold(.184,.981),.041,.26-.18*tap,.123,-.316-.52*tap,'point')
        a.p.stretch-=.111*a.hit(1.123)
        a.blink(1.111)
      } else {
        a.far(a.set(.865,.218),.067,.435,.108,-.079,'point')
        a.p.stretch+=.077*a.hit(1.08)
      }
    }],
    // The queen sets the pace. The train weighs more with every step.
    [['strut','heave','lift','aside'], a=>{
      const march=a.pulse(.21,1.239,2.232)
      if(a.lead) {
        a.sway(.088*march)
        a.look(a.set(.942),-.551,.143)
      } else {
        const lift=a.set(.858,.429)
        a.both(a.set(.282),-.041,-.09+.265*lift+.03*march,.182,-1.069)
        a.p.stretch-=.088*a.hit(1.34)
        a.blink(1.34)
      }
    }],
    // An unplanned public appearance is always an occasion for a bow.
    [['shield','doubt','curtsey','grin'], a=>{
      const bow=a.lead?a.set(1.245,.353):a.hold(.904,1.264,.252)
      a.p.pitch+=.207*bow
      a.p.headPitch+=.199*bow
      a.p.stretch-=.086*bow
      a.blink(a.lead?1.509:1.221)
    }],
  ],
} as const satisfies Scenes<'rim'|'stable'|'fianchetto'|'pin'|'battery'>
