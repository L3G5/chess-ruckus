import type { Scenes } from './actor'

export const major = {
  connected:[
    // Open sight line. Both curtains shut at once.
    [['wave','gasp','peek','lost'], a=>{
      if(a.lead) {
        a.look(a.hold(.669,1.224),.77,.051)
        a.near(a.set(.783),-.102,.043,.212,.558,'fist')
        a.blink(1.38)
      } else {
        const shut=a.set(.96,.405)
        a.far(a.set(.632),.107-.221*shut,.264,.192,-.21,'fist')
        a.near(a.set(.632),.014-.131*shut,.217,.247,-.216,'fist')
        a.p.stretch-=.093*a.hit(1.38)
        a.look(a.set(.752),.203,-.04)
      }
    }],
    // The shaker follows the salt. The recipient notices a little late.
    [['please','pack','stare','duck'], a=>{
      const toss=a.set(.989,.206)
      if(a.lead) {
        a.look(a.hold(.848,1.335),.687,-.468*a.hit(1.226,.244))
        a.p.stretch-=.093*a.hit(1.414)
        a.blink(1.423)
        a.near(a.set(1.218),-.114,.075,.146,.26,'fist')
      } else {
        a.far(a.set(.619),.107-.159*toss,.029+.303*toss,.146,-1.052+1.547*toss)
        a.p.pitch+=.131*a.hit(1.092)
        a.look(a.set(1.015),.881,-.225+.321*a.set(1.222))
      }
    }],
    // The two versions of beating a rug.
    [['wave','squint','drum','fold'], a=>{
      if(a.lead) {
        const wave=a.pulse(.235,.927,4.224)
        a.far(a.hold(.226,.934),.099+.097*wave,.332,.074,-.281+.731*wave)
        a.blink(1.431)
      } else {
        const thump=a.hit(1.16)+a.hit(1.42)
        a.far(a.set(.838),.063,.319-.298*thump,.116,-.072-1.036*thump,'fist')
        a.p.pitch+=.13*thump
      }
    }],
    // A long echo meets a very short temper.
    [['call','ear','scold','stare'], a=>{
      if(a.lead) {
        const listen=a.hold(.462,.979)
        a.far(listen,.033,.302,.058,.062)
        a.look(listen,.836,.014)
        a.sway(-.11*listen)
      } else {
        a.both(a.set(.838),-.028,.024,.067,.674,'fist')
        a.p.stretch+=.104*a.hit(1.217)
      }
    }],
    // Adjust the focus. Freeze the sitter at a safe distance.
    [['star','camera','wait','doubt'], a=>{
      if(a.lead) {
        a.p.yaw-=a.s*.367*a.hold(.243,1.126)
        a.blink(1.138)
      } else {
        const focus=a.pulse(.399,.936,3.413)
        a.far(a.hold(.331,.913),-.076,.254,.188,.546*focus,'fist')
        a.near(a.set(.937),-.061,.229,.163,-.141)
        a.p.pitch-=.126*a.hit(1.083)
      }
    }],
    // A running embrace. Both discover the need for brakes.
    [['run','shield','push','recoil'], a=>{
      const stop=a.hit(1.18,.178)
      if(a.lead) {
        const run=a.pulse(.213,.989,4.397)
        a.sway(.104*run)
        a.far(a.hold(.468,1.061),.169,.162+.079*run,.027,-1.076)
        a.near(a.hold(.468,1.061),-.022,.179-.079*run,.083,-.518)
        a.p.pitch-=.271*stop
      } else {
        a.both(a.set(.847),-.027,.229,.12,-.093)
        a.p.stretch-=.116*stop
      }
      a.blink(1.177)
    }],
  ],
  openFile:[
    // The horn clears the road. Even the king gets out of the way.
    [['hunt','grin','single','recoil'], a=>{
      const honk=a.hit(1.24)
      if(a.lead) {
        a.look(a.hold(.379,.903),-.557+.987*a.set(.572),.297)
        a.sway(.139*a.hit(1.29))
        a.blink(1.273)
      } else {
        a.far(a.hold(.735,1.32),-.03,.16-.114*honk,.133,-.34,honk>.22?'fist':'open')
        a.p.stretch-=.098*honk
      }
    }],
    // A gust along the file blows the crown just out of reach.
    [['run','stare','catch','sky'], a=>{
      a.sway(.076*a.set(.945))
      const wind=a.hold(.29,.727)
      if(a.lead) {
        const dash=a.pulse(.173,.874,4.724)
        a.sway(.081*dash)
        a.p.stretch+=.043*dash
        a.look(a.set(.804),.912,-.347)
      } else {
        a.p.pitch-=.143*wind
        a.look(a.set(.535),.418-.832*a.set(.883),-.503)
        a.both(a.set(.794),.013,.421+.072*a.pulse(1.093,1.371,4.069),.074,-.225)
      }
    }],
    // Count to zero. Follow the entire ice cream queue around the corner.
    [['count','grin','tease','slump'], a=>{
      const queue=a.set(.596,.673)
      if(a.lead) a.look(a.set(.424),-.234+1.144*queue,.236)
      else {
        a.look(a.set(.723),-.638,.164)
        a.far(a.set(.857),.168,.151,.08,-1.188,'point')
      }
    }],
    // One more lap of chalk before the road opens.
    [['strut','down','pack','doubt'], a=>{
      if(a.lead) {
        const ready=a.hold(.263,.79)
        a.p.pitch+=.226*ready
        a.sway(.082*a.pulse(.374,.842,3.76))
        a.look(a.set(.913),.801,.445)
      } else {
        const chalk=a.pulse(.642,1.438,5.339)
        a.far(a.set(.523),.028+.096*chalk,-.072+.027*chalk,.174,-2.548,'point')
        a.p.stretch-=.106*a.set(.736)
      }
    }],
    // Wave the rook through. The rook starts backing up.
    [['wave','doubt','lost','gasp'], a=>{
      if(a.lead) {
        a.far(a.hold(.231,.902),.084,.317,.115,-.254+1.013*a.pulse(.202,.865,2.712))
        a.look(a.set(1.134),.822,.184)
      } else {
        const reverse=a.hit(1.07)+a.hit(1.37)
        a.p.pitch-=.161*reverse
        a.p.yaw-=a.s*.532*a.hold(.817,1.307)
        a.look(a.set(.839),-.949+1.614*a.set(1.104),.157)
      }
    }],
    // Sketch the chalk line. Hopscotch has right of way.
    [['single','down','bounce','stare'], a=>{
      if(a.lead) {
        const line=a.set(.235,.375)
        a.far(a.hold(.129,.757),.013+.127*line,.281-.326*line,.092,-.68-1.414*line,'point')
        a.look(a.hold(.164,.699),-.312,-.225+.708*line)
        a.p.headPitch-=.112*(a.hit(.914)+a.hit(1.163)+a.hit(1.358))
      } else {
        a.p.lift=0
        a.hop(.818,.09,.172)
        a.hop(1.027,.112,.203)
        a.hop(1.26,.071,.18)
        a.sway(.131*a.hold(.825,1.394))
      }
    }],
  ],
  opposition:[
    // Measure the neutral square. Plant the first potato.
    [['measure','down','pack','gasp'], a=>{
      if(a.lead) {
        const span=a.hold(.195,.71)
        a.far(span,.14,.038,.16,-1.152)
        a.near(span,-.049,.038,.16,-1.152)
        a.look(a.set(.375),.476,.473)
      } else {
        const dig=a.hit(1.14)+a.hit(1.42)
        a.near(a.set(.844),-.078,.056-.134*dig,.156,-1.095)
        a.p.pitch+=.131*dig
        a.p.stretch-=.09*dig
      }
    }],
    // Kindly lead the way. A step backwards under cover of etiquette.
    [['offer','doubt','curtsey','squint'], a=>{
      a.sway(.051*a.set(1.036))
      if(a.lead) {
        a.near(a.hold(.264,1.094),-.06,.078,.193,-.588)
        a.p.pitch+=.069*a.hit(.47)
        a.look(a.set(1.137),.758,.273)
      } else {
        a.hop(1.043,.059,.187)
        a.sway(.104*a.hit(1.219))
        a.p.pitch-=.199*a.hold(.932,1.143)
        a.far(a.set(1.059),.164,.21,.086,-.831)
      }
    }],
    // One boundary, one loose shadow. Roll it up and hide it.
    [['floor','down','clutch','stare'], a=>{
      if(a.lead) {
        const line=a.set(.256,.396)
        a.far(a.hold(.137,.693),.177-.234*line,-.034,.134,-2.49,'point')
        a.look(a.hold(.224,1.163),.046+.679*line,.457)
      } else {
        const fold=a.set(.849,.562)
        const bunch=a.pulse(.876,1.361,5.078)
        a.both(a.set(.529),.018-.137*fold,-.103+.174*fold+.06*bunch,.149,.216+.476*fold,'fist')
        a.p.stretch-=.12*a.hit(.895,.226)
      }
    }],
    // Two hands reach. Only one is expecting a handshake.
    [['offer','lean','pour','stare'], a=>{
      if(a.lead) {
        a.near(a.hold(.238,1.211),-.106,.045,.198,-.389)
        a.look(a.set(.663),.706,.288)
        a.blink(1.399)
      } else {
        const shake=a.pulse(1.084,1.431,6.064)
        a.far(a.hold(.295,1.388),-.06,.159+.073*shake,.157,.997+.46*shake,'fist')
        a.look(a.set(.515),.984,.127)
      }
    }],
    // Draw the fountain high in the air. Let the other king try it.
    [['star','sky','quiz','recoil'], a=>{
      const path=a.set(.19,.61)
      const jet=Math.sin(Math.PI*path)
      if(a.lead) {
        a.far(a.hold(.13,.851),.137-.192*path,.074+.377*jet,.122,-1.208+1.119*path,'point')
        a.blink(1.397)
      } else {
        const spout=a.hold(1.061,1.37)
        if(spout>.34)a.p.face='kiss'
        a.p.pitch+=.142*a.hit(1.36)
        a.look(a.set(.876),.721,-.264*a.hit(1.24))
      }
      a.look(a.hold(.203,.757),a.lead?-.315+.938*path:.865-.412*path,.156-.549*jet)
    }],
    // The cat occupies the square and curls up for a nap.
    [['wait','down','pillow','small'], a=>{
      if(a.lead) {
        a.near(a.hold(.182,.933),-.123,.084,.171,.173)
        a.look(a.set(.861),.616,.573)
      } else {
        a.near(a.hold(.534,1.116),-.103,.008,.182,-2.465,'point')
        a.sway(.102*a.set(1.213))
        a.p.stretch+=.027*a.pulse(1.221,1.554,6.291)
      }
    }],
  ],
  early:[
    // A queen sleepwalks past the sentry, then wakes up.
    [['vow','pillow','lost','gasp'], a=>{
      if(a.lead) {
        a.p.stretch+=.084*a.hit(.218)
        a.look(a.hold(.515,1.258),.771,.191)
        a.blink(1.409)
      } else {
        const sleep=a.hold(.209,1.221)
        a.p.blink=Math.max(a.p.blink,sleep)
        a.both(sleep,-.048,.177,.177,-.181)
        a.sway(.081*a.pulse(.267,1.113,2.045))
        a.hop(1.303,.102,.162)
      }
    }],
    // A very tight fourth boot. Pull, pull, pop.
    [['call','heave','tug','recoil'], a=>{
      if(a.lead) {
        const come=a.pulse(.189,.81,3.334)
        a.far(a.hold(.131,.868),.062,.299,.074,-.23+.632*come)
        a.look(a.hold(.397,1.137),.741,.478)
        a.blink(1.36)
      } else {
        const pull=a.hit(.871)+a.hit(1.111)+a.hit(1.361)
        a.both(a.set(.391),-.077,-.092+.182*pull,.177,.334,'fist')
        a.p.pitch-=.16*pull
        a.hop(1.252,.101,.212)
      }
    }],
    // The knight calls the court. The queen slips away.
    [['wave','peek','hush','lost'], a=>{
      if(a.lead) {
        a.look(a.hold(.228,.731),-.762,-.076)
        a.far(a.hold(.607,.866),.102,.341,.021,-.574)
        a.look(a.set(1.149),.976,.28)
        a.near(a.set(1.102),-.086,.057,.191,.276,'fist')
      } else {
        a.p.yaw-=a.s*.483*a.set(.972)
        a.look(a.set(1.124),-.877,.16)
        a.hop(1.033,.043,.147)
        a.hop(1.258,.051,.162)
        a.sway(.091*(a.hit(1.146)-a.hit(1.383)))
      }
    }],
    // The fanfare is a single sleepy note. Show her the time.
    [['star','ear','count','slump'], a=>{
      if(a.lead) {
        const applause=a.hold(.177,.811)
        a.far(applause,.163,.288,.057,-.849)
        a.near(applause,.006,.289,.058,-.428)
        a.blink(.77)
        a.look(a.set(1.092),.734,.39)
      } else {
        const clock=a.set(.746)
        a.near(clock,-.113,.067,.165,.951,'fist')
        a.far(clock,-.136,.134-.097*a.hit(1.221),.211,1.71,'point')
        a.look(clock,.281,.368)
      }
    }],
    // Night gallop. She supplies the steps, then plugs her ears.
    [['pillow','fold','run','gasp'], a=>{
      const beat=a.pulse(.932,1.363,4.79)
      if(a.lead) a.sway(.061*beat)
      else {
        const gallop=a.hold(.851,1.249)
        a.far(gallop,.024,.104+.131*beat,.102,-.334,'fist')
        a.near(gallop,-.048,.104-.131*beat,.098,-.334,'fist')
        a.p.stretch+=.074*beat
        a.both(a.set(1.266),.013,.283,.051,-.14)
        a.blink(1.394)
      }
    }],
    // Turn back for the forgotten keys. Check both pockets just in case.
    [['scold','doubt','tease','down'], a=>{
      if(a.lead) {
        a.far(a.set(1.008),.012-.088*a.hit(1.247),-.041,.016,.433,'fist')
        a.near(a.set(1.117),.01-.093*a.hit(1.487),-.041,.018,.433,'fist')
        a.look(a.set(1.081),-.342+.754*a.set(1.286),.584)
      } else {
        const loop=a.set(.869,.462)*2*Math.PI
        a.far(a.set(.732),.061+.108*Math.sin(loop),.248-.131*Math.cos(loop),.114,-.427+.538*Math.sin(loop),'point')
        a.p.headRoll+=a.s*.162*Math.sin(loop)
      }
    }],
  ],
} as const satisfies Scenes<'connected'|'openFile'|'opposition'|'early'>
