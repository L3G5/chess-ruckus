import {testFoley} from '../ru-move-foley/test'
import {rookSounds} from './props'

testFoley('r',rookSounds,{
  0:[['jack',.13],['bolt',.267],['fold',.537]],
  2:[['terracotta',.151],['terracotta',.34],['terracotta',.565],['helmet',.789],['terracotta',.858]],
  6:[['bolt',.238],['tarmac',.487],['bolt',.63]],
  8:[['deny',.198],['clipboard',.472],['agree',.64]],
},[1,3,7],'the lift, bricks, road and clipboard')
