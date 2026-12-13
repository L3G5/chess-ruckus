import {Hz,sample} from '../foley/instruments.ts'
import {radioSounds} from './radio.ts'

// The peak of a 10 ms moving-energy window gives the audible instant
// of impact. That is usually a few milliseconds after the sample starts.
function attack(data){
  const width=Hz*.01
  let best=0,sum=0,frame=0
  for(const [i,value] of data.entries()){
    sum+=value*value
    if(i>=width)sum-=data[i-width]**2
    if(sum>best){best=sum;frame=i}
  }
  return Number(((frame-width*.5)/Hz).toFixed(4))
}
for(const sound of Object.keys(radioSounds)){
  console.log(sound+':['+[0,1].map(take=>attack(sample(sound,take))).join(',')+'],')
}
