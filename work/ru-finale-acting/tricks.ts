import { wave } from '../choreography/motion'
import type { Book, Play } from './actor'

const tram:Play=a=>{
  const {p,i}=a
  const sway=a.hit(.014,.24,.417)-.79*a.hit(.401,.6,.931)+.47*a.hit(1.37,1.604,1.944)
  const jam=a.on(.871,1.19,1.769,2.581)
  const spring=a.at(2.19,2.62)
  const call=a.on(2.94,3.34,3.724,4.123)
  const take=a.at(4.116,4.389)
  a.x=.093*sway+a.s*(.124-.16*spring)
  p.roll-=.199*sway
  if(i===0){
    const glance=a.on(1.376,1.878,2.161,2.41)
    const flight=a.hop(2.19,2.62,.407)
    const catchUp=a.hit(3.423,3.789,4.163)
    a.x-=.118*spring
    a.z=.189*spring
    a.look(.817-1.598*glance-.728*flight-.627*catchUp,
      -.184*jam+.186*catchUp,-.23*jam+.26*take)
    p.roll+=.197*flight-.109*call
    p.stretch+=.093*jam-.111*glance-.106*take
    a.hand(-1,1,.308,.637+.129*sway,.144,-.341)
    a.hand(1,jam,.116,.419,.334,.847,'fist')
    a.both(flight,.412,.757,.109,-.889)
    a.hand(-1,spring,.258,.241,.092,-1.77,'fist')
    a.hand(1,call,.193,.538,.337,.556,'fist')
    a.both(take,.326,.433,.232,-1.109)
    a.face('oops')
    a.face('smile',glance+spring)
    a.face('shock',take)
    return
  }
  const see=a.hit(2.069,2.398,2.887)
  const me=a.hit(4.403,4.581,4.873)
  a.look(-.719+.603*jam+.244*call+.468*take,-.302*see-.098*call+.183*me,
    .139*jam-.195*see-.222*take)
  p.stretch+=.146*jam-.161*see+.092*call+.093*take-.095*me
  p.roll+=.146*call+.12*take
  a.hand(1,1,.387-.068*jam,.99-.058*sway-.053*jam,.108+.039*jam,-.28,'fist')
  a.hand(-1,1,.306,.476,.198,-.632)
  a.hand(-1,jam,.102,.527,.261,.514,'fist')
  a.hand(-1,see,.357,.789,.119,-.433)
  a.hand(-1,call,.131,.673,.277,.086)
  a.hand(-1,take,.476,.533,.253,-1.156)
  a.heart(-1,me)
  a.face('scared')
  a.face('shock',see+call)
  a.face('oops',take)
}

const homework:Play=a=>{
  const {p,i}=a
  const inspect=a.on(-.671,-.2,.528,.958)
  const tick=a.hit(.128,.39,.602)
  const proud=a.on(.862,1.272,1.586,2.153)
  const finger=a.on(1.738,2.3,2.646,3.146)
  const rap=a.hit(3.021,3.21,3.431)
  const order=a.on(2.855,3.189,3.688,4.141)
  const dad=a.at(4.036,4.27)
  if(i===0){
    const scold=a.on(2.22,2.539,3.654,4.137)
    const beam=a.hop(1.184,1.54,.142)
    const follow=a.on(2.26,2.576,2.759,3.099)
    a.look(.841-.562*proud-1.551*follow-1.787*dad,
      .16*inspect-.182*proud+.134*scold-.161*dad,-.166*inspect+.188*scold+.074*dad)
    p.roll+=-.081*inspect+.087*follow+.118*dad
    p.stretch+=.071*proud-.161*scold-.077*rap+.11*dad
    a.both(inspect,.127,.464,.267,.653,'fist')
    a.heart(1,proud)
    a.hand(-1,proud,.283,.578+.187*beam,.128,-.305)
    a.both(scold,.276,.246,.129,-1.827,'fist')
    a.hand(-1,dad,.369,.771,.129,-.904,'point')
    a.hand(1,dad,.066,.602,.263,.089)
    a.face('smile')
    a.face('smug',proud)
    a.face('scared',scold)
    a.shut(rap)
    return
  }
  const answer=a.at(4.34,4.697)
  const overhear=a.hit(4.505,4.783,4.959)
  a.look(-.852+.629*inspect-.232*finger-.128*answer,.294*inspect+.097*tick-.153*finger+.116*rap-.147*answer,
    .188*proud-.167*order+.327*overhear)
  p.pitch+=.103*inspect+.113*rap
  p.roll+=.152*finger-.114*answer
  p.stretch+=.083*proud+.086*order+.114*answer
  a.hand(-1,1,.23-.082*inspect,.434+.05*inspect+.073*order-.06*rap,.303,-.619,'fist')
  a.hand(1,1,.181,.564,.253,.541,'fist')
  a.hand(1,inspect+order,.046-.073*tick,.732-.098*tick-.148*rap,.355,.934,'fist')
  a.hand(1,finger,-.146,.798,.421,1.134,'fist')
  a.hand(1,answer,.189,.44-.114*overhear,.238,.453,'fist')
  a.face('smug')
  a.face('angry',finger+order)
  a.face('shock',answer)
}

// His breakfast is at stake. He times every game to the second.
const egg:Play=a=>{
  const {i,p}=a
  const bow=a.on(.028,.27,.422,.756)
  const gasp=a.hit(1.057,1.31,1.671)
  const ask=a.on(1.939,2.23,2.569,3.147)
  const check=a.on(2.732,3.081,3.629,4.108)
  const tap=a.hit(3.214,3.33,3.438)+a.hit(3.436,3.54,3.648)
  const count=a.hit(4.083,4.2,4.307)+a.hit(4.305,4.43,4.526)+a.hit(4.527,4.66,4.789)
  if(i===0){
    const poise=a.on(.716,1.238,1.741,2.109)
    const lean=a.on(3.015,3.379,4.339,4.726)
    const see=a.at(4.451,4.72)
    a.look(.84-.63*bow-.588*see,.164*bow-.135*poise+.273*lean+.061*tap,-.216*ask+.124*lean+.217*see)
    p.roll+=-.126*ask-.17*lean+.092*see
    p.stretch+=-.11*bow+.141*poise-.063*lean
    p.pitch+=.269*bow+.062*lean
    a.hand(-1,bow,.43,.487,.071,-1.27)
    a.heart(1,bow+poise)
    a.hand(-1,poise,.268,.288,.113,-1.663,'fist')
    a.hand(1,ask,.392,.488,.246,-1.073)
    a.hand(-1,lean,.086,.554,.255,.745,'fist')
    a.both(see,.334,.483,.163,-1.065)
    a.face('smile')
    a.face('smug',poise)
    a.face('oops',lean)
    a.face('shock',see)
    a.shut(bow)
    return
  }
  const alarm=a.on(.73,1.179,1.706,2.339)
  const decide=a.at(3.787,4.151)
  const agree=a.at(4.672,4.891)
  a.look(-.871+.623*check+.829*decide-.832*agree,.158*bow-.221*gasp+.224*check-.143*decide+.19*agree,
    .127*ask-.211*check+.116*count)
  p.stretch+=.185*gasp-.082*check-.037*count
  p.roll+=-.149*gasp+.11*check
  p.pitch+=.149*check
  a.hand(-1,1,.353-.131*check,.323+.109*check+.056*gasp,.292,-.452,'fist')
  a.hand(1,alarm,.327,.727,.118,-.467)
  a.hand(1,ask,.239,.639,.193,.127,'point')
  a.hand(1,check,-.032,.813-.083*tap,.368,1.972,'point')
  a.hand(1,decide,.351,.683-.198*count,.179,-.684-.73*count,'point')
  a.hand(1,agree,.292,.433,.219,-.904)
  a.face('smug')
  a.face('shock',alarm)
  a.face('oops',ask+check)
  a.face('smile',agree)
}

const ears:Play=a=>{
  const {p,i,t}=a
  const greet=a.on(-.11,.315,.54,.993)
  const dream=a.on(.826,1.218,1.659,2.13)
  const ask=a.on(1.911,2.37,2.621,3.095)
  const feel=a.at(3.27,3.833)
  const scratch=a.on(4.015,4.122,4.809,4.97)
  const beat=a.hit(4.125,4.265,4.332)+a.hit(4.357,4.494,4.562)+a.hit(4.609,4.738,4.806)
  if(i===0){
    const refuse=a.on(2.866,3.122,3.378,3.689)
    const left=a.at(3.504,3.973)
    const itch=wave(t-4.113,4.137)*scratch
    const lean=a.at(3.896,4.289)
    const flight=a.hop(1.27,1.66,.27)
    a.look(.775-.671*dream-.761*feel+.519*wave(t,1.96)*refuse,
      .179*greet-.204*dream-.194*feel+.079*itch,.178*greet-.162*dream+.121*itch-.14*lean)
    p.roll+=.171*flight-.122*feel+.088*beat
    p.pitch-=.092*lean
    p.stretch+=-.086*greet+.084*dream-.123*lean+.066*beat
    p.lift+=.057*beat
    a.both(greet,.175,.436,.251,.887,'fist')
    a.both(dream,.422,.554+.224*flight,.122,-.765+.205*flight)
    a.hand(1,refuse,.326,.62,.112,-.113)
    a.hand(1,feel,.215+.027*itch,.865+.085*itch,.004,.428,'fist')
    a.hand(-1,left,.215-.027*itch,.865-.085*itch,.004,.428,'fist')
    a.face('smile')
    a.face('smug',dream)
    a.face('oops',refuse+feel)
    a.face('smile',lean)
    a.shut(lean)
    return
  }
  const watch=a.hit(1.093,1.486,1.919)
  const tryIt=a.at(4.403,4.797)
  a.look(-.774+.677*tryIt,-.177*greet-.211*watch-.098*feel+.104*tryIt,.214*ask-.189*feel)
  p.roll+=-.087*watch+.146*ask-.119*tryIt
  p.stretch+=.119*greet+.069*feel-.132*tryIt
  a.hand(1,greet,.387,.701,.113,-.614)
  a.hand(-1,greet,.377,.52,.216,-1.184)
  a.heart(-1,watch)
  a.hand(-1,ask,.312,.622,.207,-.519,'point')
  a.hand(1,feel,.081,.569,.264,.821,'fist')
  a.hand(1,tryIt,.263,.78-.037*beat,.101,.213,'point')
  a.face('smile')
  a.face('oops',ask)
  a.face('shock',feel)
  a.face('smug',tryIt)
}

// Keep the king downstage of the measuring rook. Her hands mark the
// span one after another. He gets half-way up before her palm finds him.
const bed:Play=a=>{
  const {p,i}=a
  const order=a.on(-.143,.167,.654,1.197)
  const bed=a.at(1.18,1.61)
  const span=a.on(1.845,2.191,2.818,3.147)
  const first=a.at(2.227,2.49),second=a.at(2.466,2.74)
  const rise=a.on(3.061,3.493,4.112,4.25)
  const flatten=a.hit(4.086,4.25,4.491)
  const size=a.at(4.289,4.61)
  const bounce=a.hit(1.61,1.692,1.806)+a.hit(4.25,4.33,4.462)
  if(i===0){
    const work=a.on(1.207,1.884,2.719,3.327)
    const tap=a.hit(2.137,2.24,2.36)+a.hit(2.37,2.49,2.588)+a.hit(2.628,2.74,2.859)
    const catchHim=a.on(3.722,4.063,4.261,4.486)
    const done=a.at(4.664,4.863)
    // Move up to the edge of the bed, then lean in for the second push.
    a.x=.115*work+.046*size+.086*catchHim
    a.z=-.247*bed+.109*catchHim
    a.look(.864-.434*work-.738*size,
      .168*order+.312*work+.091*tap-.117*rise+.181*size,-.235*rise+.159*done)
    p.roll+=-.184*work-.19*catchHim+.091*done
    p.stretch+=.137*order+.074*rise+.186*work+.061*bed
    p.pitch+=.156*work+.121*catchHim
    a.hand(1,order,.431,.488,.196,-2.397,'point')
    a.hand(-1,order,.278,.233,.057,-1.872,'fist')
    a.touch(-1,span,-.301+.137*first,.872-.067*tap,.232,.155)
    a.touch(1,span,.014+.227*second,.851-.062*tap,.208,-.765)
    a.hand(-1,rise,.154,.515,.244,.783,'fist')
    a.touch(1,catchHim,.119-.141*flatten,1.137-.29*flatten,.213,-1.207)
    a.both(size,.461,.513,.244,-1.096)
    a.face('angry')
    a.face('smug',work+size)
    a.face('oops',rise)
    a.face('smile',done)
    return
  }
  const protest=a.on(.601,1.082,1.328,1.651)
  p.headYaw-=.16*a.hit(2.194,2.543,2.888)
  const flat=bed-.581*rise
  a.x=.261*bed
  a.z=.335*bed
  a.look(-.816+.79*flat,.151*order-.16*rise-.102*size,.162*protest-.164*rise)
  p.roll+=1.379*flat-.092*bounce
  p.lift+=.032*flat
  p.stretch+=.073*protest-.105*bed-.068*flatten
  a.hand(-1,protest,.083,.472,.242,.783,'fist')
  a.hand(1,bed,.229,.237,.276,-1.74,'fist')
  a.hand(-1,bed,.071,.317,.37,.518,'fist')
  a.hand(1,rise,.385,.598,.144,-1.411)
  a.face('oops')
  a.face('angry',protest+rise)
  a.face('sad',flat)
  a.face('shock',flatten+size)
  a.shut(bounce+flatten)
}

export const tricks={smother:tram,scholar:homework,fool:egg,hatch:ears,castle:bed} satisfies Book
