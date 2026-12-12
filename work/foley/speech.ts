import type { Role } from '../choreography/index'
import type { Sound } from './instruments'

type Note = [sound: Sound, beat: number, gain: number, pitch: number]
type Line = Note[]

// A beat is a fraction of the talk gesture. Leave room between the two
// stresses for a glance at the other actor, or at the audience.
const lines: Record<Role, Record<string, Line>> = {
  p: {
    // Pip talks down the size of the room. Nell gets louder on the second fist.
    Pip:    [['yap',.114,.138,1.15], ['chirp',.335,.092,1.07], ['mutter',.59,.108,.94]],
    Nell:   [['yap',.176,.135,.95], ['yap',.626,.158,1.06]],
    // Lou demonstrates the landing. Dot already has a tiny royal flourish.
    Lou:    [['mutter',.069,.086,.98], ['chirp',.346,.114,1.17], ['yap',.596,.147,.88]],
    Dot:    [['yap',.11,.127,1.18], ['ask',.48,.12,1.21], ['string',.704,.04,1.875]],
    Len:    [['yap',.166,.138,.91], ['ask',.603,.126,.96]],
    Kit:    [['yap',.093,.14,1.02], ['mutter',.324,.106,.88]],
    Gus:    [['mutter',.131,.103,.84], ['yap',.401,.134,1.07], ['mutter',.651,.089,.89]],
    Winnie: [['chirp',.135,.108,1.13], ['chirp',.341,.114,1.13], ['yap',.591,.136,1.05]],

    Vee:    [['chirp',.074,.102,1.09], ['yap',.253,.148,1.14], ['ask',.64,.108,1.13]],
    Art:    [['ask',.191,.124,.89], ['yap',.537,.134,.84]],
    // Sal greets the crowd twice. Jem has exactly one thing to say.
    Sal:    [['yap',.095,.13,1.21], ['chirp',.399,.114,1.08], ['chirp',.611,.124,1.18]],
    Jem:    [['yap',.239,.156,.97]],
    Bo:     [['yap',.185,.122,.82], ['mutter',.635,.117,.81]],
    Mae:    [['yap',.133,.129,1.07], ['chirp',.647,.105,.94]],
    Cal:    [['yap',.066,.125,.96], ['yap',.314,.116,1.04], ['ask',.579,.128,1.17]],
    Una:    [['chirp',.157,.1,1.16], ['yap',.383,.135,1.08], ['yap',.647,.105,.91]],

    Tess:   [['yap',.173,.122,1.1], ['whisper',.56,.12,.94]],
    Dom:    [['mutter',.088,.108,.97], ['yap',.366,.143,.93], ['yap',.622,.107,.89]],
    Ivy:    [['ask',.106,.117,1.08], ['yap',.394,.14,1.2], ['chirp',.579,.098,1.16]],
    // Zed nods off, then catches the end of the question.
    Zed:    [['mutter',.123,.101,.78], ['yap',.72,.136,1.13]],
    Jo:     [['yap',.128,.135,.98], ['ask',.404,.104,.97], ['ask',.645,.116,1.09]],
    Max:    [['chirp',.109,.108,.98], ['yap',.274,.147,1.04], ['yap',.626,.137,1.14]],
    Paz:    [['gasp',.101,.1,1.07], ['yap',.373,.14,1.13], ['mutter',.594,.09,1.04]],
    Gail:   [['yap',.172,.14,1.04], ['gasp',.534,.114,1.13]],

    Rob:    [['yap',.143,.14,.89], ['chirp',.423,.096,.9], ['mutter',.67,.097,.83]],
    Flo:    [['yap',.096,.154,1.07], ['yap',.294,.105,.94]],
    // Ted counts off a rhyme. Nan clicks the meter.
    Ted:    [['yap',.105,.126,.94], ['yap',.368,.104,.94], ['yap',.631,.137,1.12]],
    Nan:    [['yap',.155,.133,1.03], ['mutter',.47,.101,1.02], ['knock',.701,.091,1.31]],
    Val:    [['yap',.182,.119,1.04], ['ask',.466,.124,1.14]],
    Ace:    [['hum',.091,.118,1.14], ['yap',.534,.142,1.04]],
    Hal:    [['whisper',.143,.112,.9], ['yap',.381,.12,.97], ['mutter',.606,.103,.92]],
    Fay:    [['chirp',.186,.117,1.14], ['yap',.547,.136,1.11], ['shutter',.729,.087,1.19]],
  },
  n: {
    // Fizz misses the rim once. Brio marches, Port looks both ways,
    // Julep dances two steps then trips over the third.
    Fizz:  [['glass',.163,.119,1], ['glass',.262,.065,1.16], ['hic',.647,.152,1.08]],
    Brio:  [['glass',.177,.113,.93], ['knock',.399,.128,1.12], ['hic',.624,.16,.93]],
    Port:  [['ask',.105,.119,.81], ['glass',.43,.095,.84], ['hic',.708,.144,.85]],
    Julep: [['glass',.121,.1,1], ['glass',.349,.109,1.25], ['hic',.588,.146,1.17]],
    Perry: [['glass',.132,.095,.97], ['cork',.393,.14,1.06], ['hic',.562,.15,1.05]],
    Cider: [['glass',.117,.11,1.08], ['knock',.324,.121,1.27], ['knock',.504,.102,1.27], ['hic',.678,.152,1]],
    Pedro: [['glass',.137,.105,.87], ['hum',.306,.115,.97], ['hic',.652,.148,.89]],
    Dolly: [['glass',.201,.107,1.12], ['hic',.458,.131,1.11], ['hic',.684,.126,1.04]],
  },
  b: {
    // Hush fades out. Basil leans in for a quote. Agnes gasps first.
    Hush:   [['whisper',.115,.154,.88], ['whisper',.393,.128,.81], ['whisper',.637,.099,.73]],
    Basil:  [['whisper',.093,.159,.98], ['whisper',.29,.117,1.13], ['ask',.582,.104,1.04]],
    Agnes:  [['gasp',.107,.124,.96], ['whisper',.41,.124,.93], ['whisper',.638,.149,1.07]],
    Inky:   [['whisper',.101,.144,1.03], ['whisper',.286,.121,1.2], ['paper',.548,.103,1.44]],
    Vesper: [['whisper',.154,.153,.96], ['hum',.482,.123,1.3]],
    Quill:  [['paper',.074,.09,1.03], ['whisper',.377,.15,.85], ['whisper',.617,.115,1.02]],
    Pearl:  [['whisper',.134,.13,1.1], ['gasp',.529,.132,1.15], ['whisper',.701,.146,1.13]],
    Clem:   [['whisper',.086,.146,.76], ['whisper',.379,.112,.9], ['mutter',.599,.099,.9]],
  },
  r: {
    // Listen for the order of the inspection and the verdict.
    Brick: [['grunt',.09,.161,.87], ['knock',.437,.139,.79], ['knock',.708,.151,.75]],
    Rita:  [['grunt',.13,.152,1.18], ['knock',.454,.134,1.04], ['knock',.626,.11,1.14]],
    Bolts: [['knock',.144,.131,.92], ['knock',.362,.137,.92], ['grunt',.573,.156,.95]],
    Fern:  [['paper',.108,.115,1.12], ['grunt',.35,.154,1.08], ['stamp',.689,.165,1.07]],
    Moss:  [['knock',.18,.142,.73], ['grunt',.345,.143,.8], ['knock',.751,.136,.65]],
    Lena:  [['knock',.153,.144,1.1], ['grunt',.306,.15,1.15], ['paper',.618,.121,1.23]],
    Vic:   [['grunt',.098,.149,.89], ['knock',.429,.126,.98], ['knock',.66,.141,.72]],
    Soot:  [['grunt',.093,.149,1.04], ['knock',.423,.108,.9], ['gasp',.603,.114,.89]],
  },
  q: {
    // Velvet holds the house. Sopra conducts both downbeats. Encore
    // starts another phrase in the middle of her own curtain call.
    Velvet:  [['aria',.141,.122,.91], ['string',.649,.056,1.5]],
    Sopra:   [['string',.151,.075,1.875], ['aria',.242,.119,1.14], ['string',.638,.07,1.5]],
    Taffeta: [['string',.103,.061,1.25], ['aria',.333,.127,1.04]],
    Encore:  [['aria',.072,.103,1.1], ['aria',.533,.099,1.19]],
  },
  k: {
    // Edwin holds his pose. Oswald starts to panic before he's finished.
    Edwin:  [['hum',.124,.143,.89], ['squeak',.674,.119,.97]],
    Oswald: [['hum',.072,.13,1.03], ['squeak',.356,.107,1.09], ['squeak',.59,.124,1.19]],
    Albie:  [['hum',.15,.131,.83], ['squeak',.558,.107,.88]],
    Hector: [['hum',.077,.119,.99], ['hum',.365,.128,1.16], ['squeak',.663,.133,1.05]],
  },
}

const endings = {
  q: 'aria', r: 'grunt', b: 'whisper', n: 'hic',
} as const

export function personalLine(role: Role, name: string): Line | undefined {
  if (Object.hasOwn(lines[role], name)) return lines[role][name]
  if (role === 'p' || role === 'k' || !Object.hasOwn(lines.p, name)) return

  // After promotion, keep the actor's opening and let the new job
  // take over the punchline. Keep the long sung note clear of the reply.
  const [opening, ...rest] = lines.p[name]
  const beat = rest.at(-1)?.[1] ?? .63
  return [opening, [endings[role], role === 'q' ? Math.min(.47, beat) : beat,
    role === 'q' ? .108 : .142, opening[3]]]
}
