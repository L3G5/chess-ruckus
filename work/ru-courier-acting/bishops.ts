import type { Actor, Scenes } from './actor'

function boot(a:Actor, at:number, side:number) {
  const kick=a.hop(at-.156,.072,.156)
  a.sway(.076*side*kick)
  a.look(a.hit(at,.227),side*.386,.523)
}
function pie(a:Actor, dough:boolean) {
  const slide=a.set(.479,.311)
  const weight=dough?.118:.059
  a.near(a.hold(.139,1.123),-.063,.146-.103*slide,.144,-1.064)
  a.far(a.hold(.139,1.123),.102,.143+.147*slide,.152,-1.241)
  // The heavier filling pulls even a puffed-out chest off centre.
  if(dough)a.sway(-.105*a.hold(.261,.908))
  a.sway(-weight*slide)
  a.look(a.hold(.269,1.277),-.459+1.148*slide,.264)
}
function corner(a:Actor) {
  const spill=a.hit(1.37,.128)
  a.far(a.set(.938),.132-.231*a.set(1.082,.288),.204-.187*spill,.174,-.819)
  a.near(a.set(.926),-.128,.035,.19,-1.138)
  a.look(a.set(.972),.281,.426)
  a.blink(1.37)
}
function door(a:Actor, at:number) {
  const hinge=a.set(at-.163,.338)
  a.far(a.hold(at-.412,at+.197),.176-.269*hinge,.365-.381*hinge,.159,-.982+.94*hinge,'fist')
  a.sway(.125*a.hold(at-.271,at+.142))
  a.p.yaw-=a.s*.527*a.hit(at,.316)
}
function trim(a:Actor, up:number) {
  const snip=a.hit(.48,.157)
  a.near(a.hold(.164,.719),-.085+.069*snip,up+.123*snip,.158,-.761+.832*snip,'point')
  a.far(a.hold(.199,.719),-.132,.211-.088*snip,.179,.883)
  a.sway(-.062*snip)
}
function rain(a:Actor) {
  const drops=a.hit(.542,.077)+a.hit(.674,.073)
  a.sway(-.082*a.hit(.483,.204)+.062*drops)
  a.blink(.542)
  a.blink(.674)
  a.far(a.hold(.31,.918),.013,.412-.051*drops,.074,.883)
  a.p.stretch-=.043*drops
}
export const bishops = {
  arrivalB:[
    [['floor','peek','heave','ear'], a=>{
      if(a.lead) {
        a.near(a.hold(.261,.825),-.055,.043,.119,-1.924,'point')
        a.look(a.set(1.104),.945,.486)
        a.blink(1.39)
      } else {
        boot(a,.52,1)
        boot(a,.746,-1)
        const reach=a.set(1.073,.317)
        a.far(reach,.221,-.015,.081,-1.779)
        a.look(reach,-.655,.625)
        a.sway(.12*reach)
      }
    }],
    [['offer','gaze','pack','gasp'], a=>{
      if(a.lead) {
        pie(a,false)
        a.blink(1.374)
      } else {
        a.p.headPitch+=.077*(a.hit(.706,.048)+a.hit(.772,.044)+a.hit(.83,.044))
        corner(a)
      }
    }],
    [['measure','lean','grin','doubt'], a=>{
      if(a.lead) {
        a.near(a.hold(.228,.853),-.063,.052,.113,-.998)
        a.sway(.126*a.hold(.249,.781))
        a.blink(1.46)
      } else {
        door(a,1.285)
        a.p.stretch-=.084*a.hit(1.46)
      }
    }],
    [['quiz','gasp','ear','aside'], a=>{
      if(a.lead) {
        trim(a,.203)
        a.look(a.set(1.265),-.51,.081)
      } else {
        a.sway(.105*a.hit(.517))
        a.near(a.set(1.074),.016,.275+.064*a.hit(1.345),.081,-.09)
        a.p.headRoll+=a.s*.181*a.set(1.148)
        a.blink(.48)
      }
    }],
    [['gasp','small','flee','sky'], a=>{
      if(a.lead) {
        a.look(a.hold(.235,.936),.54,-.314+.536*a.set(.473))
        a.blink(1.475)
      } else {
        rain(a)
        a.sway(.156*a.hit(1.27,.259))
        a.look(a.set(1.121),-.179,-.492)
        a.p.stretch-=.107*a.hit(1.459)
        a.blink(1.459)
      }
    }],
    [['wait','ear','whisper','lost'], a=>{
      if(a.lead) {
        a.near(a.hold(.283,.798),-.076,.201,.133,-1.261,'point')
        a.look(a.set(1.16),-.801,.14)
        a.p.headRoll+=a.s*.16*a.hit(1.492)
      } else {
        a.sway(-.098*a.hold(.523,1.418))
        a.near(a.set(.957),-.063,.239,.179,.226)
        a.p.pitch+=.126*a.hit(1.339,.209)
        if(a.hit(1.339,.128)>.33)a.p.face='kiss'
      }
    }],
  ],
  repeatB:[
    [['offer','gaze','shrug','stare'], a=>{
      if(a.lead) {
        a.near(a.hold(.131,.61),-.039,.144-.196*a.hit(.486),.138,-1.175)
        a.look(a.set(1.162),.865,.521)
        a.blink(1.47)
      } else {
        boot(a,.486,-1)
        boot(a,.674,1)
        boot(a,1.268,-1)
        a.far(a.set(1.243),.178,.012,.074,-2.056,'point')
        a.look(a.set(1.264),-.677,.326)
      }
    }],
    [['strut','doubt','down','slump'], a=>{
      if(a.lead) {
        pie(a,true)
        a.blink(1.384)
      } else {
        a.sway(.127*a.hit(.736,.244))
        corner(a)
      }
    }],
    [['quiz','aside','grin','heave'], a=>{
      if(a.lead) {
        a.look(a.hold(.262,.873),.707,.423)
        a.both(a.set(.952),.014,.206,.099,-.126)
        a.sway(.164*a.set(1.096,.264))
        a.blink(1.36)
      } else {
        door(a,.57)
        a.near(a.set(.997),-.081,.103,.165,-.927)
        a.look(a.set(1.192),.596,.251)
      }
    }],
    [['offer','stare','scold','peek'], a=>{
      if(a.lead) {
        trim(a,.122)
        a.look(a.set(1.153),.725,-.264)
      } else {
        a.blink(.48)
        a.sway(.106*a.hit(.517))
        const miss=a.set(1.299,.161)
        a.far(a.set(1.006),-.057+.196*miss,.353+.089*miss,.183,-.08,'fist')
        a.look(a.set(1.142),-.407,-.303)
        a.blink(1.46)
      }
    }],
    [['ear','small','duck','gasp'], a=>{
      if(a.lead) {
        a.look(a.hold(.148,.872),.567,-.224+.451*a.set(.433))
        a.look(a.set(1.235),.493,.48)
        a.blink(1.413)
      } else {
        rain(a)
        a.hop(1.17,.122,.243)
        a.near(a.hold(.937,1.304),-.088,.16,.188,-.412)
        a.p.pitch+=.19*a.hit(1.382,.161)
        a.sway(.112*a.hit(1.324,.156))
        a.both(a.set(1.295),-.024,-.014,.101,-1.28)
        a.p.stretch+=.094*a.hit(1.507,.067)
      }
    }],
    [['quiz','stare','grin','ear'], a=>{
      if(a.lead) {
        const pull=a.set(.462,.206)*(1-a.set(1.062,.15))
        a.far(a.hold(.204,1.154),.014-.182*pull,.295,.077+.151*pull,.184+.801*pull)
        a.p.headYaw-=a.s*.579*pull
        a.sway(-.068*pull+.134*a.hit(1.16))
        a.blink(1.161)
      } else {
        a.look(a.set(.367),.569,.019)
        a.p.pitch+=.139*a.hit(1.32,.208)
        a.far(a.set(.992),-.122,.201,.197,.318)
      }
    }],
  ],
  entryCheckB:[
    [['floor','squint','single','recoil'], a=>{
      if(a.lead) {
        a.far(a.hold(.14,.814),.14-.267*a.set(.337,.154),.039+.249*a.set(.542,.178),.161,.39,'point')
        a.blink(1.403)
      } else {
        const slash=a.set(1.114,.289)
        a.far(a.set(.866),.141-.262*slash,.395-.382*slash,.162,-.75+1.13*slash)
        a.sway(-.12*a.hit(1.305,.193))
      }
    }],
    [['tease','gasp','small','grin'], a=>{
      if(a.lead) {
        a.look(a.hold(.274,.758),.077+.607*a.set(.41),.438-.402*a.set(.45))
        a.near(a.set(.401),-.065,.242,.13,-1.024,'point')
        a.blink(1.327)
      } else {
        const drain=a.set(1.03,.29)
        a.both(a.set(.852),.013,.293-.355*drain,.099,-.114-.938*drain)
        a.p.stretch-=.079*drain
        a.p.headPitch+=.218*drain
      }
    }],
    [['wait','down','tease','peek'], a=>{
      if(a.lead) {
        a.look(a.set(.926),-.292+.564*a.set(1.317),.484)
        boot(a,1.309,-1)
        boot(a,1.459,1)
      } else {
        a.far(a.hold(.187,.687),.174-.283*a.set(.328),-.028,.137,-1.474)
        a.near(a.set(.956),-.087,-.029,.163,-1.955,'point')
        a.look(a.set(.919),.637,.44)
      }
    }],
    [['scold','gasp','tug','doubt'], a=>{
      const rattle=a.pulse(a.lead?1.237:1.103,1.472,7.3)
      if(a.lead) {
        a.far(a.hold(.173,.882),.171,.299,.082,-.651,'point')
        a.near(a.set(.918),-.088,.066+.061*rattle,.159,.348,'fist')
        a.blink(1.456)
      } else {
        a.far(a.set(.815),.126,.034+.062*rattle,.124,.36,'fist')
        a.near(a.set(.968),-.06,.219+.062*rattle,.131,.341,'fist')
        a.sway(.068*rattle)
      }
    }],
    [['quiz','ear','offer','stare'], a=>{
      if(a.lead) {
        a.sway(.157*a.hold(.357,.863))
        a.look(a.hold(.253,.884),-.711,.439)
        a.blink(1.302)
      } else {
        const drop=a.set(1.294,.178)
        a.both(a.set(1.033),-.036+.099*drop,.128-.198*drop,.116,-.15,'fist')
        a.p.stretch-=.126*a.hit(1.472)
      }
    }],
    [['strut','lost','gasp','grin'], a=>{
      if(a.lead) {
        const lob=a.set(.261,.207)
        a.far(a.hold(.059,.723),-.022,.142+.224*lob,.157-.334*lob,.216)
        a.p.yaw-=a.s*1.066*a.hold(.159,.648,.259)
        a.look(a.set(1.21),.675,.25)
      } else {
        a.look(a.hold(.384,1.16),.737-1.324*a.set(.793),-.361)
        a.sway(.153*a.hit(1.342))
        a.blink(1.342)
        a.far(a.set(1.152),-.03,.196,.113,.079)
      }
    }],
  ],
} as const satisfies Scenes<'arrivalB'|'repeatB'|'entryCheckB'>
