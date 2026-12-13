import { accent, arc, beat, ramp } from '../choreography/motion'

export const tick=.162,tock=.210,here=.28,shuffle=.418,skip=.503,snap=.565,fold=.619,land=.795
export const watch=(t:number)=>beat(t,.046,.116,.244,.272)
export const aside=(t:number)=>.372*ramp(t,.359,shuffle)+.095*ramp(t,.638,.755)
export const stepBack=(t:number)=>-.094*beat(t,.189,.258,.332,.381)

// The brass feet take a hop of their own. The velvet trails the
// movement of the posts, sags on landing and bobs up once.
export function barrier(t:number){
  const size=beat(t,.048,.103,.658,.738)
  const across=ramp(t,.454,.543)
  const jump=arc(t,2*skip-snap,snap)
  const bounce=accent(t,.545,snap,.584)-.52*accent(t,.584,.601,.635)
  const x=.463-.918*across
  const draw=ramp(t,.414,.476)
  const z=.241-.45*draw+.121*ramp(t,.524,.597)
  const length=1.808-.308*draw
  const y=.002+.099*jump+.145*(1-ramp(t,.061,.112))
  const sag=.267+.073*jump+.074*bounce+.036*accent(t,.1,.112,.14)
  return {x,y,z,sag,size,length}
}
