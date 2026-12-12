// Run with node --import tsx work/anekdot/audit.ts. No game or network required.
import assert from 'node:assert/strict'
import { anecdotes } from './index'

const roles = new Set('pnbrqk')
const cues = new Set('mutter insist point boast freeze whisper laugh sigh inspect flinch shrug bow deny offer notice count celebrate panic ponder deadpan'.split(' '))
const used = new Set<string>()
const pairs = new Set<string>()
const totals = [0, 0], longest = [0, 0], maxTitle = [0, 0]
const lengths: Record<number, number> = {}
const seen = [new Set<string>(), new Set<string>()]

assert.equal(anecdotes.length, 28)
assert.equal(new Set(anecdotes.map(scene => scene.id)).size, anecdotes.length)
for (const { id, title, pair, lines } of anecdotes) {
  assert.match(id, /^[a-z]+(?:-[a-z]+)*$/)
  assert.ok(pair.length === 2 && pair.every(role => roles.has(role)), id)
  pairs.add([...pair].sort().join(''))
  assert.equal(title.length, 2)
  assert.ok(lines.length >= 3 && lines.length <= 6, id)
  assert.equal(new Set(lines.map(l => l[0])).size, 2, id)
  lengths[lines.length] = (lengths[lines.length] ?? 0) + 1
  for (const [index, [actor, cue, ru, en]] of lines.entries()) {
    assert.equal(actor, index % 2, id)
    totals[actor]++
    assert.ok(cues.has(cue), id)
    used.add(cue)
    for (const [lang, text] of [ru, en].entries()) {
      assert.ok(text === text.trim() && text.length > 0 && !/\s{2}|\n/.test(text), text)
      assert.match(text, lang ? /[a-zA-Z]/ : /[а-яА-ЯёЁ]/)
      assert.doesNotMatch(text, lang ? /[а-яА-ЯёЁ]/ : /[a-zA-Z]/)
      longest[lang] = Math.max(longest[lang], text.length)
      assert.ok(text.length <= 86, id)
      if (text.length > 60) console.warn('Long line', id, text)
      assert.ok(!seen[lang].has(text) || text.length <= 10, text)
      seen[lang].add(text)
      assert.ok(title[lang].length <= 35, title[lang])
      maxTitle[lang] = Math.max(maxTitle[lang], title[lang].length)
    }
  }
}
assert.equal(pairs.size, 21)
assert.deepEqual(used, cues)
console.log({ scenes: anecdotes.length, turns: totals[0] + totals[1], lengths, longest, maxTitle, pairs: pairs.size, cues: used.size })
