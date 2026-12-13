import type {Clay} from '../../src/art/sculpt'
import {face,flat,sides} from '../props/frame'
import {crankRadius,pinDepth} from './index'

const brass='#ffb116',light='#ffeb86',lip='#753014',dark='#201629',scarlet='#f61b16'
export function bow(m:Clay){
  for(const s of sides){
    const y=s*.161
    m.ring(lip,[0,y,0],.14,.046,flat,32)
    m.ring(brass,[0,y,0],.136,.047,flat,32)
    for(const k of sides){
      m.ring(light,[0,y,.036*k],.153,.01,flat,32)
      m.ring('#cc6512',[0,y,.035*k],.115,.009,flat,32)
    }
  }
  m.drum(dark,[0,0,0],.092,.092,.084,face)
  m.ring(brass,[0,0,.036],.081,.018,flat)
  m.ball(scarlet,[0,0,.046],[.061,.061,.039])
  m.ball('#fff8d8',[-.022,.019,.082],.014)
  // An ivory knob at the rim gives the paw a purchase.
  m.drum(dark,[0,crankRadius,pinDepth],.03,.03,pinDepth*1.52,face)
  m.ball(light,[0,crankRadius,pinDepth*1.749],[.042,.042,.021])
}

export function axle(m:Clay){
  m.drum(lip,[0,.491,0],.057,.061,.981)
  m.drum(brass,[0,.516,0],.059,.059,.783)
  for(const y of [.13,.206,.755,.83])m.ring(light,[0,y,0],.061,.011)
  m.drum(dark,[0,.081,0],.11,.087,.132)
  m.drum(brass,[0,.15,0],.107,.107,.039)
  m.ball(dark,[0,.955,0],[.088,.132,.088])
}

export function carriage(m:Clay){
  m.drum(dark,[0,-.073,0],.041,.043,.135)
  m.ball('#411b25',[0,0,0],[.092,.048,.092])
  m.ring(brass,[0,.002,0],.078,.019)
  for(const s of sides){
    m.tube(dark,[[0,.018,0],[s*.101,.069,0],[s*.216,.149,0]],.024)
    m.ball(brass,[s*.118,.08,.006],.027)
  }
  m.drum(dark,[0,.043,0],.038,.055,.073)
}

export function bell(m:Clay){
  m.lathe(dark,[[0,-.052],[.143,-.029],[.171,-.012],[.171,.005],[.079,.07],[0,.07]])
  m.lathe(scarlet,[[.167,-.015],[.171,.006],[.161,.058],[.127,.103],[.092,.124],[.042,.138],[0,.143]])
  m.ring(brass,[0,.009,0],.167,.013)
  m.ring('#ff7a27',[0,.038,0],.16,.006)
  m.drum(lip,[0,.142,0],.04,.04,.041)
  m.ball(brass,[0,.161,0],[.038,.023,.038])
  m.ball('#fff3ad',[-.073,.095,.1],[.036,.012,.014],[.71,0,.426])
}

export function striker(m:Clay){
  m.drum(brass,[0,.087,0],.015,.019,.186)
  m.ball(dark,[0,.185,0],.052)
  m.ball(brass,[-.017,.203,.038],.013)
}
