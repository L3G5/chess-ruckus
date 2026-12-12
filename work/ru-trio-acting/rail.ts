import { blink, emote, opposite, phase, wave } from '../choreography/motion'
import type { Book, Play } from './actor'

const compartment:Play=a=>{
  const {i,t,p}=a
  const seat=a.at(.42,1.05)
  const step=t-(2-i)*.061
  const shock=a.hit(2.082+(2-i)*.061,2.25+(2-i)*.061,2.568+(2-i)*.061)
  const sway=wave(step-2.327,1.263)*a.at(2.254,2.715)
  const rails=Math.abs(wave(step-.309,2.089))*a.at(2.41,2.76)
  const away=a.at(4.084,4.321)
  p.roll+=-.158*shock+.042*sway
  p.headRoll+=.085*sway+.106*shock
  p.stretch+=.085*shock-.025*rails
  a.x=.033*sway+.048*shock
  if(i===1){
    const panic=a.on(2.18,2.393,2.747,3.437)
    const waveOut=wave(t-4.437,2.791)*a.at(4.432,4.618)
    const ask=a.on(2.715,3.113,3.932,4.281)
    a.voice(-1,.362)
    a.z=-.264+.413*seat
    a.lead(.437,.89,.104)
    a.head(-.79+1.61*a.at(.794,1.236)-.76*panic-1.673*ask-1.85*away,-.157+.22*seat-.17*ask)
    p.stretch-=.114*a.on(.837,1.092,1.825,2.122)
    p.stretch+=.121*away
    p.pitch+=.072*panic
    a.both(panic,.288,.611,.217,-.213)
    a.point(-1,away,.635)
    a.arm(-1,a.at(4.417,4.561),.33+.061*waveOut,.731,.178,-.222+.842*waveOut)
    a.chest(1,away)
    emote(p,'smile',a.on(.32,.61,1.845,2.181))
    emote(p,'scared',panic+away)
    return
  }
  const s=i===0?1:-1
  const invite=i===0?a.on(-.114,.244,.71,1.221):a.on(.429,.812,1.175,1.834)
  const grand=i===2?a.on(.849,1.165,1.578,1.883):a.on(1.18,1.45,1.836,2.13)
  const station=i===0?a.at(4.284,4.502):a.at(4.368,4.634)
  const soft=a.on(2.739,3.274,3.728,4.17)
  a.voice(s,.671)
  a.x-=s*.079*invite
  a.head(s*.787-(i===0?1.693:.207)*station,.07+.097*seat-.313*station,s*.146*soft)
  p.pitch+=.122*soft-.115*grand-.093*station
  p.stretch+=.095*grand-.063*seat+.161*station
  a.arm(s,invite,.367,.481-.168*seat,.241,-.964)
  a.chest(opposite(s),grand)
  a.arm(s,station,.185,.537,.219,.226)
  blink(p,shock)
  emote(p,'smug',grand)
  emote(p,'shock',station)
}

const textbook:Play=a=>{
  const {i,p}=a
  const mother=a.on(2.378,2.79,3.76,4.245)
  const one=a.hit(5.239,5.37,5.503)
  const two=a.hit(5.467,5.61,5.78)
  if(i===0){
    const up=a.on(.013,.287,1.413,1.8)
    const look=a.on(.848,1.179,1.72,2.061)+a.on(4.231,4.815,5.597,5.818)
    const grin=a.at(5.56,5.8)
    const echo=a.hit(3.281,3.398,3.525)+a.hit(3.598,3.712,3.913)
    a.voice(1,.212)
    a.head(.868-.712*look-.763*grin,-.16+.552*look,.108*mother)
    a.x=.122*a.at(.31,.746)
    a.z=.19*up+.113*look
    p.pitch+=.128*look-.086*echo
    p.headPitch-=.097*echo
    p.stretch+=.125*up+.064*one+.118*two
    a.both(1,.161,.416+.115*up+.039*one+.069*two,.271,-.761)
    emote(p,'smile',up+grin)
    emote(p,'oops',mother)
    return
  }
  if(i===1){
    const read=a.on(.218,.69,1.043,1.314)+a.on(4.218,4.618,5.428,5.711)
    const chest=a.on(.734,1.148,2.19,2.564)
    const flinch=a.hit(3.113,3.296,3.49)+a.hit(3.467,3.625,3.86)
    const sink=a.at(5.371,5.727)
    a.voice(-1,.513)
    a.head(-.89+1.764*mother+.91*sink,.188+.198*read-.394*chest-.229*mother,-.231*sink)
    p.roll+=.115*read+.099*flinch
    p.stretch+=.156*chest-.124*flinch-.196*sink
    a.chest(1,chest)
    a.both(mother,.185,.514+.102*flinch,.236,.347)
    a.arm(-1,read,.334,.389,.212,-.82,'point')
    a.z=.179*read-.156*mother
    emote(p,'smug',chest)
    emote(p,'scared',mother)
    emote(p,'sad',sink)
    return
  }
  const cut=a.hit(3.122,3.26,3.413)+a.hit(3.421,3.57,3.749)
  const recognize=a.on(.249,.605,.804,1.263)
  const strict=a.on(1.712,2.314,4.116,4.53)
  const pride=a.at(5.422,5.824)
  a.voice(-1,.39)
  a.head(-.782+.682*pride,.111-.133*strict+.147*cut-.225*pride,-.156*a.hit(1.218,1.66,2.2))
  a.x=-.039*mother
  p.roll+=.086*cut
  p.headPitch+=.131*recognize
  a.arm(1,recognize,.169,.563,.197,.451,'fist')
  p.pitch+=.102*cut-.098*pride
  a.chest(1,strict)
  a.arm(-1,strict,.333+.071*cut,.694-.215*cut,.168,-.347-1.202*cut,'point')
  a.both(pride,.243,.421,.193,-.947)
  emote(p,'angry',strict)
  emote(p,'smug',pride)
}

const hide:Play=a=>{
  const {i,p,t}=a
  if(i!==1){
    const s=i===0?1:-1
    const shut=a.at(i===0?.515:.643,i===0?.64:.78)
    const count=i===0?a.hit(1.083,1.29,1.581):a.hit(2.039,2.24,2.602)
    const answer=a.at(i===0?4.027:4.13,i===0?4.243:4.324)
    const tease=a.at(5.272+i*.081,5.598+i*.081)
    const footstep=i===0?a.hit(2.063,2.314,2.702):a.hit(1.103,1.394,1.765)
    const listen=a.hit(3.021+i*.121,3.373+i*.131,3.818+i*.057)
    a.voice(s,.261)
    a.head(.823*s*(1-shut)+.543*s*answer,.16*shut-.192*answer+.227*count,-.145*s*tease)
    a.both(shut,.135,.584,.321,.214)
    a.arm(s,count,.313,.756,.086,-.04,'point')
    a.arm(s,answer,.396,.498,.168,-1.342,'point')
    a.arm(s,tease,.35,.447,.187,-.832)
    p.headRoll-=s*(.162*footstep+.123*listen)
    p.headPitch+=.117*listen
    p.blink=Math.max(p.blink,shut)
    p.stretch+=.087*count+.059*tease
    emote(p,'smug',shut)
    return
  }
  const back=a.on(.596,.987,2.621,3.034)
  const hideLeft=a.on(.857,1.263,1.458,2.235)
  const hideRight=a.on(1.458,2.235,2.443,2.849)
  const found=a.at(4.216,4.569)
  const protest=a.at(4.791,5.203)
  const hurry=a.on(.641,.868,2.831,3.017)
  a.voice(1,.322)
  a.z=-.918*back+.209*a.at(2.935,3.331)
  a.x=.861*(hideRight-hideLeft)
  const run=phase(t,.632,3.02)
  p.lift+=.064*Math.abs(wave(run,3.5))
  p.roll+=.153*(hideRight-hideLeft)+.091*wave(run,3)
  a.head(-.78+1.65*a.at(.265,.641)-1.613*a.at(1.821,2.17)+1.53*a.at(2.547,2.982)
    -1.588*found+1.616*a.at(5.149,5.467)-.89*a.at(5.602,5.861),-.147*hurry+.187*found)
  p.stretch-=.054*hurry+.207*found-.184*protest
  a.both(hurry,.213,.507,.229,-.161,'fist')
  a.both(a.on(2.89,3.19,3.594,3.911),.341,.728,.104,-.499)
  a.both(protest,.355,.577,.147,-.617)
  emote(p,'smile',hurry)
  emote(p,'shock',found)
  emote(p,'angry',protest)
}
export const rail:Book={compartment,textbook,hide}
