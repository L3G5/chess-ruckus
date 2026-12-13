import {testFoley} from '../ru-move-foley/test'
import {queenSounds} from './props'

testFoley('q',queenSounds,{
  0:[['comedy',.196],['tragedy',.426],['bolt',.717],['comedy',.759]],
  1:[['fringe',.218],['silkSnap',.432],['gasp',.563],['glove',.719]],
  4:[['carton',.28],['carton',.492],['kernel',.551],['kernel',.565],['kernel',.585],
    ['kernel',.608],['kernel',.748],['kernel',.797],['kernel',.844]],
  11:[['lowCourse',.228],['middleCourse',.453],['highCourse',.677],
    ['pearl',.727],['pearl',.789],['pearl',.842]],
},[1,4,7,Math.SQRT2*5],'the masks, scarf, popcorn and balalaika')
