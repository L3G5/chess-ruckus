import type { Play } from '../ru-finale-acting/actor'
import { accent, beat, ramp } from '../choreography/motion'

// They wave at a third person in the gallery. The little messenger has to
// interpret her signs, then wait for the king to understand one of them.
const beanie:Play=a=>{
  const {i,p}=a
  const call=a.on(-.33,.16,.84,1.96)
  const returnWave=a.on(.71,1.22,1.76,2.27)
  const miming=a.on(1.86,2.32,2.69,3.08)
  const crown=a.on(2.83,3.19,3.68,4.06)
  const tap=a.hit(3.17,3.28,3.39)+a.hit(3.38,3.49,3.65)
  const hatsOn=a.at(4.19,4.43)
  if(i===0){
    const wave=a.hit(.09,.28,.41)+a.hit(.4,.53,.71)
    const listen=a.on(1.37,1.84,2.13,2.48)
    const see=a.on(3.13,3.48,3.68,4.03)
    const point=a.on(3.75,4.04,4.41,4.72)
    const approval=a.at(4.46,4.79)
    a.look(.86-1.88*call-.44*listen-.73*see-.61*approval,
      -.23-.13*call+.14*listen+.25*approval,-.188*wave+.31*listen+.19*crown)
    p.stretch+=.106*wave-.11*listen+.053*tap
    p.roll+=.144*call-.214*point
    a.hand(-1,call,.36+.117*wave,.718+.05*wave,.12,-.38+.89*wave)
    a.hand(1,call,.164,.432,.216,.53,'fist')
    a.hand(-1,listen,.274,.583,.13,.22)
    a.both(miming,.244,.74-.169*a.at(2.35,2.62),.101,.16)
    a.hand(1,point,.304,.739,.211,-.93,'point')
    a.hand(-1,point,.259,.61,.106,.282,'point')
    a.hand(1,approval,.242,.638,.181,.079)
    a.face('smile')
    a.face('oops',listen+miming)
    a.face('sad',see)
    a.face('smug',approval)
    p.headPitch+=.164*a.hit(4.61,4.77,4.92)
    return
  }
  const salute=a.hit(1.08,1.3,1.46)+a.hit(1.45,1.59,1.76)
  const question=a.hit(2.04,2.49,2.94)
  const reach=a.on(3.99,4.19,4.46,4.67)
  const after=a.at(4.46,4.74)
  a.look(-.779-.536*returnWave+.572*crown+.722*reach+.015*after,
    .21-.48*returnWave-.36*crown-.209*reach-.093*after,-.231*question-.105*after)
  p.stretch+=.104*returnWave-.079*question+.122*crown-.112*hatsOn
  p.roll+=.128*question-.077*tap
  a.hand(-1,returnWave,.356+.133*salute,.91,.109,-.5+.907*salute)
  a.hand(1,question,.363,.469,.259,-1.192)
  a.hand(1,crown,.418-.111*tap,1.015,.071,.93,'point')
  a.heart(-1,crown)
  a.both(reach,.31,1.197-.433*hatsOn,.081+.035*hatsOn,.104,'fist')
  a.both(after,.145,.472,.3,.89,'fist')
  a.face('oops')
  a.face('smile',returnWave+after)
  a.face('smug',crown)
  a.face('scared',reach)
  a.shut(a.hit(4.31,4.463,4.643))
}

// The horse demonstrates an incoming parabola. The monarch sees the arc
// perfectly well, but mistakes the demonstration for an invitation.
const bucket:Play=a=>{
  const {i,p}=a
  const duck=a.on(-.04,.31,.67,1.06)
  const look=a.on(.89,1.24,1.71,2.11)
  const point=a.on(1.83,2.19,2.73,3.095)
  const u=a.at(2.2,2.71),sky=4*u*(1-u)
  const dare=a.on(2.893,3.23,3.79,4.13)
  const thud=a.hit(3.16,3.31,3.52)
  const down=a.at(3.911,4.21)
  const clang=a.hit(4.39,4.471,4.626)+.53*a.hit(4.62,4.691,4.833)
  if(i===0){
    const peek=a.at(4.636,4.851)
    const brace=down-.53*peek
    a.look(.794-1.786*look+point*(-1.741+1.977*u)-.527*down+.76*peek,
      -.11+.322*duck-.22*look-.35*sky+.35*down-.304*peek,.129*dare-.22*peek)
    p.stretch+=-.157*duck+.115*sky+.043*thud-.279*down+.116*peek
    p.pitch+=.138*duck+.264*brace
    p.roll+=-.185*duck+.068*look-.163*sky+.146*down-.367*peek
    a.hand(1,duck,.383,.637-.29*duck,.246,-1.34)
    a.hand(-1,look,.313,.736,.395,.47)
    a.hand(-1,point,.44-.646*u,.65+.323*sky,.299+.173*u,-.566+2.21*u,'point')
    a.hand(1,point,.396,.683-.326*u,.232,-.628-1.8*u,'point')
    a.both(dare,.35,.52,.166,-1.052)
    a.both(down,.226,.956,.226,.712)
    a.hand(1,peek,.236,.436,.074,-.276)
    a.shut(down-peek)
    a.face('scared')
    a.face('shock',point+dare)
    a.face('oops',peek)
    return
  }
  const track=a.on(1.966,2.316,2.823,3.211)
  const confident=a.on(3.278,3.648,4.14,4.398)
  const awake=a.at(4.198,4.376)
  const bell=a.at(4.39,4.522)
  const wobble=a.hit(4.39,4.492,4.62)-a.hit(4.56,4.697,4.82)
  a.look(-.892-.23*look+.916*track*u+.612*confident+.897*awake,
    .185*duck-.326*look-.377*track-.189*confident-.241*awake+.369*bell,
    -.122*duck+.121*thud+.161*wobble)
  p.pitch-=.064*dare
  p.stretch+=.089*look+.107*confident-.226*clang-.106*bell
  p.roll+=.079*track-.062*thud+.073*wobble
  a.hand(-1,duck,.26,.501,.182,-.91)
  a.hand(1,look,.269,.898,.233,.42)
  a.hand(-1,track,.348,.806,.235,-.331,'point')
  a.hand(1,dare,.338-.209*thud,.485,.324,.876,'fist')
  a.hand(-1,dare,.29,.273,.083,-2.09,'fist')
  a.both(awake,.403,.778-.33*bell+.101*wobble,.151,-.883)
  a.shut(confident+clang)
  a.face('oops')
  a.face('smug',dare)
  a.face('smile',confident)
  a.face('shock',awake)
}

// Tap three pictures separately. After the correction, underline all three
// in one very confident stroke. The pencil and the wrist share this clock.
export function newspaperCues(t:number){
  const read=beat(t,2.834,3.117,3.869,4.237)
  const word=accent(t,3.082,3.18,3.291)+accent(t,3.333,3.44,3.559)+accent(t,3.612,3.73,3.845)
  const diagonal=ramp(t,5.198,5.691)
  const path=.5*(ramp(t,3.218,3.396)+ramp(t,3.483,3.668))-ramp(t,4.04,4.72)+diagonal
  const repeat=beat(t,4.96,5.193,5.695,5.935)
  const boast=beat(t,1.811,2.213,2.744,3.102)
  return {read,word,diagonal,path,repeat,boast}
}

const paper:Play=a=>{
  const {i,p}=a
  const rustle=a.hit(.104,.333,.59)
  const see=a.on(.87,1.28,1.81,2.15)
  const {read,word,diagonal,path,repeat,boast}=newspaperCues(a.t)
  const correct=a.on(3.96,4.286,4.788,5.121)
  if(i===0){
    const lean=a.hit(4.087,4.332,4.83)
    const front=a.at(5.714,5.923)
    a.look(.714-.584*see-.792*read+.304*path-.712*repeat-.803*front,
      .298+.089*rustle-.292*boast-.21*lean-.371*front,
      .147*see-.213*lean-.258*diagonal)
    p.roll+=-.116*see+.091*lean+.059*path
    p.stretch+=.086*boast+.053*word-.093*lean
    a.touch(1,1,-.038-.045*path,.366+.033*rustle-.033*correct,
      .294+.03*lean+.014*correct,-.246,'fist')
    const tracing=read+repeat
    // The elbow stays beside the page. Bring the pencil forward before
    // crossing the margin, then lift its point clear on the way back.
    a.touch(-1,1,-.932+(-.01+.188*path)*tracing,
      .369+.266*boast-.042*rustle-(.093+.032*path)*tracing,
      .29+(.229+.052*path+.11*(1-tracing))*tracing-.022*word,
      .019-.242*boast+(.904+.373*path)*tracing,tracing>.66?'point':'fist')
    a.face('smile')
    a.face('smug',see+front)
    a.face('oops',correct)
    return
  }
  const scan=a.at(4.281,4.519)
  const shock=a.hit(3.433,3.629,3.893)
  const reel=a.on(3.704,3.921,4.027,4.326)
  const shame=a.at(5.487,5.827)
  a.look(-.966+.827*boast+.597*reel+.676*shame,
    .199-.387*boast-.266*reel+.149*correct+.078*path,.098*read-.242*shock+.168*reel-.245*shame)
  p.roll+=.151*see-.111*boast-.279*reel+.252*correct+.147*repeat
  p.stretch+=.17*boast+.147*shock-.117*reel-.094*correct-.165*shame
  p.pitch+=.165*correct-.099*reel
  a.hand(-1,a.on(-.153,.24,.814,1.08),.41,.449,.222,-1.136)
  a.heart(1,see)
  a.both(boast,.421,.721,.141,-.916)
  a.hand(-1,read,.167,.493,.302,.993,'fist')
  a.both(reel,.318,.756,.188,-.508)
  // The king scans one column, then pulls his finger past the gripping hand.
  a.touch(-1,correct,.037+.008*scan+.247*a.at(4.733,4.91),
    .557-.225*scan,.523+.062*a.hit(4.77,4.9,5.1),-1.901,'point')
  a.both(shame,.253,.768,.16,.511)
  a.face('smile')
  a.face('smug',boast)
  a.face('shock',shock+reel)
  a.face('angry',correct)
  a.face('sad',repeat+shame)
  a.shut(shame)
}

// A rigid up-and-down waltz for the rook. Only the courtier knows a turn.
// The wall becomes visible when the rook tests it for hollowness.
const waltz:Play=a=>{
  const {i,p}=a
  const bow=a.on(-.096,.31,.736,1.126)
  const no=a.on(.921,1.242,1.716,2.144)
  const conductor=a.on(1.897,2.231,2.654,3.082)
  const dance=a.on(2.744,3.092,4.473,4.746)
  const one=a.hit(3.03,3.16,3.343)
  const two=a.hit(3.274,3.42,3.59)
  const three=a.hit(3.566,3.68,3.889)
  const step=one+two+three
  const turn=a.on(3.844,4.21,4.432,4.626)
  const stop=a.hit(4.432,4.55,4.774)
  const wall=a.at(4.566,4.911)
  const knock=a.hit(5.086,5.25,5.357)+a.hit(5.377,5.452,5.62)
  const listen=a.at(5.457,5.794)
  if(i===0){
    const delight=a.hit(2.132,2.427,2.82)
    a.look(.818-.492*bow-1.416*no-.748*dance-1.847*wall+1.432*listen,
      .113*bow-.272*delight+.107*stop+.174*knock,-.277*bow+.094*two-.327*listen)
    p.stretch+=-.085*bow+.133*delight+.092*dance-.161*step-.137*stop
    p.roll+=.134*no-.072*turn+.24*stop+.111*wall
    a.heart(-1,bow)
    a.hand(1,no,.359,.623,.242,.034)
    a.hand(-1,no,.448,.738,.071,-.967,'point')
    a.both(delight,.138,.456,.289,.754,'fist')
    a.hand(-1,dance,.443,.603,.172,-1.16)
    a.touch(1,dance,-.103-.091*turn,.591-.081*step+.074*turn,.297,-1.268)
    a.hand(-1,wall,.329+.119*knock,.605,.217,-.74,'fist')
    a.hand(-1,listen,.291,.708,.135,.076)
    a.hand(1,listen,.407,.414,.209,-1.335)
    a.face('smile')
    a.face('sad',no)
    a.face('smug',dance)
    a.face('oops',wall)
    a.shut(knock)
    return
  }
  const cue=a.hit(2.13,2.28,2.446)+a.hit(2.448,2.568,2.713)
  const panic=a.at(4.269,4.62)
  a.look(-.896+.88*conductor-.177*wall,
    .129*bow-.224*conductor-.116*turn+.211*listen,-.117*no+.123*(two-one)+.183*listen)
  p.yaw-=1.055*turn
  p.headYaw+=1.123*turn
  p.pitch+=.264*bow-.119*no-.103*turn
  p.roll+=.194*bow+.167*one-.106*two+.146*three+.227*turn-.196*stop+.083*knock
  p.stretch+=.088*conductor-.061*cue+.096*dance-.157*step-.164*stop-.107*listen
  a.heart(1,bow)
  a.hand(-1,bow,.428,.458,.176,-1.538)
  a.both(no,.355,.437,.236,-1.201)
  a.hand(1,conductor,.38,.833-.241*cue,.19,-.739,'point')
  a.hand(-1,conductor,.293,.407+.155*cue,.231,-1.079)
  a.hand(1,dance,.408,.66-.18*turn,.123,-1.176)
  a.touch(-1,dance,.09-.091*turn,.601-.081*step+.074*turn,.312,-1.356)
  a.both(panic,.146,.526,.31,.61)
  a.face('smug')
  a.face('oops',no)
  a.face('smile',dance)
  a.face('scared',panic)
  a.shut(stop+knock)
}

// She doesn't close the distance. He does all the work of getting caught.
const whisper:Play=a=>{
  const {i,p}=a
  const question=a.on(-.262,.269,.758,1.188)
  const hush=a.on(.892,1.173,1.712,2.141)
  const closer=a.at(1.88,2.366)
  const again=a.on(2.896,3.19,3.757,4.123)
  const curl=a.hit(1.16,1.32,1.527)+a.hit(3.114,3.22,3.331)+a.hit(3.305,3.42,3.572)
  const stretch=a.at(3.889,4.37)
  const grab=a.on(4.884,5.21,5.491,5.636)
  const pinch=a.hit(5.204,5.361,5.632)
  const free=a.at(5.476,5.81)
  if(i===0){
    const inspect=a.hit(2.128,2.374,2.68)
    const tease=a.on(4.053,4.35,4.791,5.131)
    const triumph=a.at(5.27,5.761)
    a.look(.907-.563*question-.77*triumph,
      .168*inspect+.192*tease-.177*triumph,-.226*question+.207*inspect+.143*tease)
    p.stretch+=-.06*hush+.083*inspect-.113*tease+.139*triumph
    p.roll+=-.104*hush+.131*inspect+.117*again-.04*grab+.206*pinch
    a.hand(-1,question,.303,.263,.079,-2.13,'fist')
    a.hand(-1,hush,.046,.651,.339,-.056,'point')
    a.hand(1,hush+again,.47-.203*curl,.609+.049*curl,.185+.137*curl,-.332+1.521*curl,'point')
    a.hand(-1,inspect,.121,.477,.292,.826)
    a.hand(-1,again+tease,.285,.739,.146,.318)
    a.hand(1,tease,.294,.349,-.115,-2.316,'fist')
    a.touch(1,grab,-.103-.079*pinch,.87+.04*pinch,.183+.056*pinch,.579,'fist')
    a.hand(-1,triumph,.342,.288,.116,-1.974,'fist')
    a.hand(1,free,.354,.709,.167,-.924)
    a.face('smile')
    a.face('oops',hush)
    a.face('smug',inspect+again+tease+triumph)
    a.shut(pinch)
    return
  }
  const first=closer-free
  const ear=stretch-free
  const willing=a.hit(3.089,3.448,3.84)
  const recoil=a.hit(5.527,5.728,5.984)
  a.look(-.874+.949*first+.363*ear+.272*pinch,
    .128*question-.066*first+.089*ear+.202*recoil,-.163*question-.171*first-.105*ear)
  p.stretch+=.089*first+.07*ear+.044*pinch
  p.roll+=.126*question+.206*first+.278*ear+.089*pinch-.266*recoil
  p.pitch+=.108*question+.069*first-.123*recoil
  a.both(question,.381,.472,.193,-1.208)
  a.hand(-1,hush,.116,.595,.326,.306)
  a.hand(-1,first,.327,.871,.125,.384)
  a.hand(-1,ear,.41,.419,.187,-1.145)
  a.hand(1,first,.324,.356,-.097,-1.998,'fist')
  a.hand(1,ear,.464,.483,.09,-1.116)
  a.hop(5.624,5.887,.178)
  a.hand(-1,free,.276,.803,.089,-.295)
  a.hand(1,free,.162,.583,.287,.681)
  p.headRoll+=.18*willing
  a.face('smile')
  a.face('oops',hush+again)
  a.face('smug',ear)
  a.face('shock',grab)
  a.face('scared',free)
  a.shut(pinch)
}

// The pawn stands as tall as before promotion, but only by pulling
// the waistband higher. Her hands never let go of the borrowed trousers.
const trousers:Play=a=>{
  const {i,p}=a
  const tall=a.on(-.114,.39,.832,1.397)
  const small=a.on(1.021,1.56,1.876,2.263)
  const display=a.on(1.923,2.341,2.811,3.29)
  const collar=a.on(2.862,3.24,3.696,4.166)
  const hike=a.at(4.13,4.34)
  const jump=a.hit(4.25,4.489,4.735)
  if(i===0){
    const cringe=a.hit(3.372,3.769,4.173)
    const admit=a.at(4.71,4.936)
    a.look(.746-.661*tall-.81*display-.631*cringe-.593*hike,
      -.263*tall+.226*small+.231*display+.374*cringe-.109*hike+.313*admit,
      -.164*small+.146*display-.146*admit)
    p.stretch+=.215*tall-.167*small+.112*display-.064*cringe
    p.roll+=.052*tall-.086*small+.083*display-.058*cringe
    a.hop(4.28,4.72,.299)
    a.both(1,.282+.036*display-.037*hike,.31+.074*tall-.033*small+.113*display+.144*collar+.172*hike+.071*jump,.23+.057*display+.048*hike,.029,'fist')
    a.face('smug')
    a.face('sad',small+cringe)
    a.face('smile',display)
    a.face('oops',hike)
    a.shut(jump)
    return
  }
  const compare=a.hit(.331,.664,1.067)
  const gasp=a.at(4.319,4.566)
  const follow=a.at(4.59,4.902)
  a.look(-.864+.572*gasp,.213+.236*small+.134*display+.169*collar-.342*jump+.177*follow,
    .139*compare-.187*display+.221*follow)
  p.pitch+=.185*small+.151*collar-.123*gasp
  p.roll+=.103*compare+.213*small+.134*collar-.164*gasp
  p.stretch+=-.106*small+.135*gasp-.229*follow
  a.hand(-1,compare,.417,.803,.213,-1.342)
  a.hand(-1,small,.352,.459,.219,-1.252)
  a.heart(1,display)
  a.hand(-1,collar,.454,.466,.226,-1.615,'point')
  a.both(gasp,.357,.644,.158,-.126)
  a.hand(1,follow,.057,.592,.323,.69)
  a.face('smile')
  a.face('oops',small+collar)
  a.face('shock',gasp)
  a.face('smug',follow)
}

export const postcards={
  'postcard-pawn':beanie,'postcard-knight':bucket,'postcard-bishop':paper,
  'postcard-rook':waltz,'postcard-queen':whisper,'postcard-again':trousers,
}
