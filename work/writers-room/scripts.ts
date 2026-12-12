/** One or two beats. 'other' is the target, onlooker, or captured piece. */
export interface Script {
  lead: 'actor' | 'other'
  line: string
  reply?: string
  language?: boolean
  cheeky?: boolean
  /** A tag to play on this speaker's next quiet move. */
  callback?: string
}

export function say(line: string, reply?: string): Script {
  return { lead: 'actor', line, reply }
}

export function other(line: string, reply?: string): Script {
  return { lead: 'other', line, reply }
}

export function strong(script: Script): Script {
  return { ...script, language: true }
}

export function seed(line: string, callback: string): Script {
  return { lead: 'actor', line, callback }
}
