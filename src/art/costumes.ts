import type { Color, Role } from '../../work/chess/types'
import { type Clay, type Point, tau } from './sculpt'

export const colors = {
  w: {
    china: '#fff2db', light: '#fffbf3', edge: '#e7ac62', shade: '#b67032', boot: '#915322',
    trim: '#dd3943', deep: '#8e2036', gem: '#f93858', cheek: '#ff9b79', glove: '#fff4d9',
    hair: '#853b24', locks: '#b65220', brow: '#421f1c', mantle: '#d12b35', mane: '#e15526',
  },
  b: {
    china: '#39375f', light: '#666095', edge: '#333254', shade: '#1e1b35', boot: '#161630',
    trim: '#9561ee', deep: '#4f289e', gem: '#46e3ff', cheek: '#ab6087', glove: '#8582b8',
    hair: '#1d122e', locks: '#302148', brow: '#17132e', mantle: '#642ac1', mane: '#312049',
  },
}
export const gold = '#ffb821', pale = '#ffe284', bronze = '#af5520', white = '#fff6dc'
const eyes = '#191127'
export const headY: Record<Role, number> = { p:.578, n:.759, r:.668, b:.69, q:.734, k:.789 }
export const headZ: Record<Role, number> = { p:.014, n:.038, r:0, b:.02, q:.019, k:.02 }
export const bodySize: Record<Role, number> = { p:.86, n:.98, r:1.01, b:.945, q:.973, k:1.04 }
export const crownY: Record<Role, number> = { p:.82, n:1.08, r:.976, b:1.17, q:1.18, k:1.34 }
type Palette = typeof colors[Color]
const pair = [-1, 1]

export function sculptBody(m: Clay, role: Role, color: Color) {
  const c = colors[color], size = bodySize[role]
  const neck = headY[role] - .165
  // Stacked foot, inset brass bead and flared plinth.
  const s: Point = [size,1,size]
  m.lathe(c.boot, [[0,.007],[.283,.007],[.321,.016],[.326,.035],[.323,.051],[.306,.065],[0,.065]], undefined, undefined, 32, s)
  m.lathe(c.china, [[.29,.032],[.329,.044],[.347,.067],[.347,.085],[.34,.106],[.313,.127],[.289,.135],[.28,.161],[0,.17]], undefined, undefined, 32, s)
  m.ring(color==='w' ? c.edge : gold,[0,.066,0],.346*size,.012)
  m.ring(c.edge, [0,.131,0], .285*size, .013)
  m.ring(c.light, [0,.15,0], .281*size, .011)
  if (role === 'r') {
    m.lathe(c.china, [[.264,.15],[.292,.17],[.29,.2],[.245,.224],[.226,.38],[.273,.452],[.28,.5],[0,.54]])
    m.ring(c.shade,[0,.27,0],.242,.017)
    m.ring(c.shade,[0,.38,0],.231,.013)
    m.block(gold,[0,.313,.23],[.131,.11,.035])
    m.block(c.deep,[0,.314,.249],[.078,.06,.02],.012)
  } else {
    // The knight has a longer bent neck and the queen has a bell skirt.
    const mid = role === 'n' ? .18 : role === 'q' ? .14 : role === 'k' ? .191 : .138
    m.lathe(c.china, [[.265*size,.151],[.27*size,.167],[.242*size,.197],
      [mid+.031,.24],[mid,.308],[mid*.94,neck-.027],[mid*1.14,neck+.024],[.211*size,neck+.088],[0,neck+.10]])
    if (role==='q') {
      m.ring(gold,[0,.245,0],.17,.016)
      m.lathe(c.trim,[[.145,.287],[.146,.313],[.149,.4],[.182,.452],[0,.47]])
    }
    if (role==='n') {
      m.ball(c.china,[0,.503,.0],[.192,.232,.19],[.19,0,0])
      for(let i=0;i<4;i++) m.ball(i===1 ? c.hair : c.mane,
        [0,.38+i*.094,-.171],[.089,.116,.091],[-.34,0,0])
      // Tiny stoppered green bottle hanging from the hussar's sash.
      m.tube(c.deep,[[-.17,.48,.073],[0,.39,.19],[.226,.285,.131]],.033)
      m.lathe('#159872',[[0,0],[.052,.002],[.06,.02],[.057,.124],[.033,.147],
        [.026,.15],[.024,.205],[0,.205]], [.206,.179,.168],[0,0,-.34],12)
      m.drum('#e0a44e',[.276,.379,.168],.027,.03,.048,[0,0,-.34],10)
      m.drum(white,[.229,.249,.168],.061,.061,.055,[0,0,-.34],12)
    }
    if (role==='k'||role==='q'||role==='b') {
      const royal = role!=='b'
      // Back cape and raised ermine collar, tucked around the stem.
      m.ball(c.deep,[0,.366,-.131],[.284,.262,.143],[.24,0,0])
      for(const i of pair) {
        m.ball(c.mantle,[i*.158,.369,-.06],[.117,.217,.165],[.1,0,i*-.26])
        if (role==='k') m.ball(white,[i*.185,neck-.041,.04],[.085,.094,.143],[.24,0,i*.33])
      }
      m.ring(royal ? gold : c.trim,[0,neck-.06,0],.211,royal ? .03:.044)
      m.ball(gold,[0,neck-.085,.195],[.069,.077,.031])
      m.ball(c.gem,[0,neck-.081,.217],[.048,.053,.03])
    }
  }
  // A single team-coloured scarf so the pawn still reads as a pawn.
  m.ring(c.shade,[0,neck-.026,0],.205*size,.031)
  m.ring(role==='r' ? gold:c.trim,[0,neck+.002,0],.228*size,.036)
  m.ring(role==='p' ? c.light : gold,[0,neck+.028,0],.218*size,.018)
  if (role==='p') {
    m.ball(c.trim,[-.169,.353,.114],[.066,.047,.078])
    m.ball(c.trim,[-.222,.296,.076],[.05,.099,.046],[0,.34,-.45])
  }
}

function horse(m: Clay, c: Palette) {
  for (const i of pair) {
    // Ears with colored insets and an arched bridle.
    m.ball(c.china,[i*.151,.234,-.029],[.073,.147,.06],[-.1,0,i*-.29])
    m.ball(c.cheek,[i*.15,.248,.012],[.035,.09,.025],[-.1,0,i*-.28])
    m.tube(c.shade,[[i*.179,.159,.026],[i*.231,.024,.06],[i*.166,-.052,.225]],.02)
    m.ball(gold,[i*.214,-.006,.115],.035)
  }
  m.ball(c.china,[0,-.027,.036],[.229,.255,.258],[.27,0,0])
  m.ball(c.china,[0,-.077,.2],[.166,.164,.181],[.5,0,0])
  // Tousled mane and jaunty forelock.
  for (let i=0;i<5;i++) {
    m.ball(i%2 ? c.hair:c.mane,[-.015-i*.005,.221-i*.061,-.087-i*.052],
      [.106,.114,.107],[-.5,.18,.31])
  }
  m.ball(c.mane,[-.07,.215,.086],[.166,.077,.09],[.19,.02,.4])
  m.ball(c.hair,[.042,.217,.09],[.116,.059,.094],[-.21,.21,.17])
  m.ring(c.trim,[0,-.115,.266],.15,.026,[.12,0,0])
  m.ball(c.edge,[0,-.138,.324],[.188,.135,.134],[.22,0,0])
  m.ball(c.china,[0,-.136,.352],[.179,.122,.129],[.22,0,0])
  for(const i of pair) {
    m.ball(c.shade,[i*.074,-.095,.457],[.029,.043,.013],[.25,i*.28,i*.4])
  }
}

function mitre(m: Clay, c: Palette, color: Color) {
  // Tall tapered silhouette and traditional diagonal notch.
  m.lathe(c.china, [[.22,.099],[.257,.108],[.271,.132],[.256,.177],
    [.247,.225],[.222,.287],[.164,.366],[.057,.472],[.021,.488],[0,.489]])
  m.ring(c.shade,[0,.126,0],.256,.019)
  m.ring(gold,[0,.155,0],.258,.024)
  m.ring(pale,[0,.167,0],.263,.008)
  m.tube(color==='b' ? '#14142c':'#7f4326',[[.092,.39,.105],[.091,.343,.161],
    [.04,.288,.22],[-.035,.229,.242]],.026)
  m.ball(gold,[0,.496,0],.044)
  m.ball(pale,[-.011,.506,.025],.018)
  for(const i of pair) {
    m.tube(gold,[[i*.042,.211,.248],[i*.174,.21,.18],[i*.237,.215,.07]],.009,6,6)
  }
  m.ball(c.hair,[0,-.222,.092],[.061,.096,.072],[-.31,0,-.055])
}

function battlement(m: Clay, c: Palette) {
  m.lathe(c.china,[[.231,-.135],[.258,-.09],[.261,.085],[.251,.147],[.218,.157],[0,.159]])
  m.lathe(c.china,[[.234,.097],[.275,.115],[.291,.146],[.298,.169],[.298,.197],
    [.289,.208],[0,.208]])
  m.ring(c.edge,[0,.121,0],.269,.011)
  m.ring(c.light,[0,.186,0],.291,.009)
  m.drum(c.shade,[0,.21,0],.183,.183,.017)
  for(let i=0;i<6;i++) {
    const a = i*tau/6
    m.block(c.china,[.232*Math.sin(a),.242,.232*Math.cos(a)],[.155,.125,.126],.021,[0,a,0])
  }
  for(const i of pair) {
    m.block(c.edge,[i*.235,-.041,.119],[.061,.135,.056],.016,[0,i*1,0])
  }
}

function regalia(m: Clay, c: Palette, king: boolean) {
  if (king) {
    // Velvet cushion and arched crown with a big cross finial.
    m.ball(c.deep,[0,.224,0],[.244,.185,.229])
    m.ball(c.mantle,[0,.257,.007],[.238,.157,.228])
    for(let i=0;i<6;i++) {
      const a=i*tau/6
      m.tube(gold,[[.239*Math.sin(a),.21,.239*Math.cos(a)],
        [.225*Math.sin(a),.334,.225*Math.cos(a)],[.127*Math.sin(a),.416,.127*Math.cos(a)],
        [0,.427,0]],.02,8,8)
    }
    m.ball(gold,[0,.425,0],.06)
    m.block(gold,[0,.498,0],[.065,.183,.065],.018)
    m.block(gold,[0,.521,.001],[.169,.062,.069],.018)
    m.ball(pale,[-.009,.525,.029],.024)
    for (const i of pair) {
      m.ball(c.hair,[i*.196,-.057,-.083],[.094,.202,.157])
      m.ball(c.hair,[i*.113,-.188,.012],[.126,.136,.183],[-.12,0,-i*.3])
      m.ball(c.hair,[i*.164,-.173,.141],[.079,.09,.058])
    }
    m.ball(c.hair,[0,-.221,.076],[.146,.137,.157])
  } else {
    // Golden fan-shaped coronet with tall points, pearls and drop earrings.
    m.ball(c.hair,[0,.035,-.101],[.299,.248,.195])
    for (const i of pair) {
      m.ball(c.locks,[i*.159,.112,.047],[.128,.139,.142],[.2,.18,i*-.2])
      for (let j=0;j<3;j++) {
        m.ball(j===1 ? c.hair:c.locks,[i*(.231+.021*j),.042-.1*j,-.005],
          [.079,.112,.138],[-.15,0,i*.33])
      }
      m.ball(gold,[i*.244,-.104,.133], .038)
      m.ball(c.gem,[i*.248,-.16,.14],[.035,.058,.032])
    }
    m.lathe(gold,[[.2,.137],[.241,.199],[.265,.277],[.224,.28],[.185,.184],[.2,.137]])
    for(let i=0;i<7;i++) {
      const a=i*tau/7
      const h=i===0 ? .17:.134
      m.drum(gold,[.244*Math.sin(a),.265+h*.43,.244*Math.cos(a)],.014,.106,h+.028,[.224,a,0],8)
      m.ball(i===0 ? c.gem:pale,[.261*Math.sin(a),.271+h,.261*Math.cos(a)],.036)
    }
    m.ball(c.mantle,[0,.241,0],[.22,.079,.222])
  }
  m.lathe(gold,[[.233,.124],[.257,.142],[.258,.166],[.268,.212],[.26,.225],[.215,.213],[.225,.125]])
  m.ring(bronze,[0,.136,0],.245,.013)
  m.ring(pale,[0,.212,0],.259,.012)
  m.ring(pale,[0,.155,0],.257,.009)
  for(let i=0;i<9;i++) {
    const a=i*tau/9
    const at:Point=[.269*Math.sin(a),.189,.269*Math.cos(a)]
    if(i===0) {
      m.block(bronze,at,[.095,.095,.032],.016,[0,0,.785])
      m.block(c.gem,[0,.191,.287],[.074,.074,.025],.01,[0,0,.785])
      m.ball('#fff9ee',[-.01,.207,.302],.011)
    } else m.ball(i%3===0? c.gem:pale,at,.02)
  }
}

export function sculptHead(m: Clay, role: Role, color: Color) {
  const c = colors[color]
  if (role==='n') return horse(m,c)
  const r = role==='p' ? .237 : role==='r' ? .25 : .246
  m.ball(c.china,[0,0,0],[r,.244,r])
  if (role === 'k' || role==='q') regalia(m,c,role==='k')
  if (role==='r') battlement(m,c)
  if (role==='b') mitre(m,c,color)
  if (role==='p') {
    // A broad warm glint on each lacquered pawn.
    m.ball(color==='b' ? c.light : '#fffbee',[-.099,.181,.103],[.041,.012,.029],[.49,0,.45])
  }
  if(role==='k'||role==='r') {
    const bushy = role==='k'
    for(const i of pair) {
      m.ball(c.hair,[i*.076,-.092,.235],[.104,bushy?.052:.036,.043],[0,i*.27,-i*.19])
      if(bushy) m.tube(c.hair,[[i*.12,-.1,.216],[i*.18,-.091,.193],[i*.209,-.049,.169]],.022,7,6)
    }
    m.ball(color==='w'?'#ffb376':'#92729a',[0,-.055,.263],[.052,.046,.041])
  } else {
    for(const i of pair) {
      m.ball(c.cheek,[i*.151,-.061,.18],[.045,.018,.011],[.13,i*.699,0])
    }
    if(role==='b') m.ring(gold,[.091,.004,.242],.091,.012,[0,.17,0],24)
  }
}

export function sculptGlove(m: Clay, color: Color, side: number, gesture: 'fist'|'open'|'point'|'rude') {
  const c=colors[color]
  m.ball(c.edge,[0,-.025,-.032],[.082,.064,.065])
  m.ball(c.glove,[0,0,0],[.091,.083,.091])
  m.ball(c.glove,[-side*.073,.01,.033],[.043,.055,.052],[0,0,-.34*side])
  if (gesture==='fist') {
    for(let i=-1;i<=1;i++) m.ball(c.glove,[i*.043,.036,.023],[.041,.049,.061])
    return
  }
  for(let i=-1;i<=1;i++) {
    const long = gesture==='open'||(gesture==='rude'&&i===0)||(gesture==='point'&&i===-side)
    m.ball(c.glove,[i*.057,long?.119:.051, .028],[.033,long?.115:.044,.035],[.03,0,-i*.2])
  }
}

export {eyes}
