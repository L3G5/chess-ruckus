// The regular instrument bank supplies its seeded noise, resonant filter,
// final fade, normalization and two-take cache to these props.
type Noise = () => number
type Band = (source: Float32Array, center: number, width: number) => Float32Array
type Instrument = (hz: number, noise: Noise, band: Band) => Float32Array

// A pocket of air breaks the surface. Small bubbles chirp higher and
// disappear sooner. Leave the attack sharp enough to place a single drip.
function drop(out: Float32Array, hz: number, start: number, pitch: number, level: number) {
  const decay = .012 * Math.sqrt(700 / pitch)
  let phase = 0
  for (let i = start; i < out.length && i - start < 6 * hz * decay; i++) {
    const t = (i - start) / hz
    const ring = Math.exp(-t / decay)
    phase += 2 * Math.PI * pitch * (1.54 - .54 * ring) / hz
    out[i] += level * Math.min(1, t * 750) * ring * Math.sin(phase)
  }
}

export const props = {
  bell(hz, noise) {
    const out = new Float32Array(Math.ceil(.143 * hz))
    // The clapper rebounds twice before a hand stops the ringing.
    // A split pair of modes gives the shell its slight beating.
    const modes = [[786,.34,.029], [1062,.72,.035], [1073,.52,.04],
      [1996,.49,.022], [2784,.27,.015], [3614,.12,.009]]
    for (const [start, level] of [[0,1], [.043,.84], [.079,.58]]) {
      const offset = Math.round(hz * start)
      for (const [pitch, strength, decay] of modes) {
        const step = 2 * Math.PI * pitch * (1 + .002 * noise()) / hz
        for (let i = offset; i < out.length; i++) {
          const age = i - offset
          out[i] += level * strength * Math.sin(step * age) * Math.exp(-age / (hz * decay))
        }
      }
      for (let i = 0; i < hz * .009; i++) out[offset + i] += level * noise() * Math.exp(-560 * i / hz)
    }
    for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, (out.length - i) / (.043 * hz)) ** 2
    return out
  },

  bubble(hz, noise, band) {
    const out = band(new Float32Array(Math.ceil(.093 * hz)).map(noise), 1300, 870)
    for (let i = 0; i < out.length; i++) out[i] *= .42 * Math.exp(-260 * i / hz)
    drop(out, hz, 0, 545 + 28 * noise(), 1)
    return out
  },

  splash(hz, noise, band) {
    const grain = new Float32Array(Math.ceil(.148 * hz)).map(noise)
    const out = band(grain, 660, 540)
    const spray = band(grain, 3180, 2020)
    for (let i = 0; i < out.length; i++) {
      const t = i / hz
      out[i] = Math.min(1, t * 250) * (out[i] * Math.exp(-39 * t) + .43 * spray[i] * Math.exp(-21 * t))
    }
    // Crowded, low bubbles at first. The last few are almost separate.
    for (let j = 0; j < 34; j++) {
      const u = (.5 + .5 * noise()) ** 2
      drop(out, hz, Math.floor(.106 * hz * u), (810 + 505 * noise()) * (1 + 1.3 * u), .76 - .42 * u)
    }
    return out
  },

  sizzle(hz, noise, band) {
    const out = band(new Float32Array(Math.ceil(.157 * hz)).map(noise), 4460, 2550)
    // A steady bed of steam punctuated by hot fat spitting in the pan.
    let pop = 0
    for (let i = 0; i < out.length; i++) {
      const u = i / out.length
      pop *= .96
      if (noise() > .985) pop += .57 + .36 * noise()
      out[i] *= Math.min(1, u * 18, (1 - u) * 6) * (.42 + pop)
    }
    return out
  },

  splat(hz, noise, band) {
    const grain = new Float32Array(Math.ceil(.102 * hz)).map(noise)
    const out = band(grain, 449, 355)
    const slap = band(grain, 1830, 1420)
    // The middle sticks first. The rim slaps flat in two stages.
    for (let i = 0; i < out.length; i++) {
      const t = i / hz
      const edge = Math.exp(-460 * Math.abs(t - .009)) + .64 * Math.exp(-277 * Math.abs(t - .021))
      out[i] = .71 * out[i] * Math.exp(-51 * t) + slap[i] * edge
    }
    drop(out, hz, 0, 189 + 11 * noise(), 1.32)
    drop(out, hz, Math.round(.021 * hz), 547 + 18 * noise(), .49)
    return out
  },
} satisfies Record<string, Instrument>
