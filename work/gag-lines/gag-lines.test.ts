import assert from 'node:assert/strict'
import test from 'node:test'
import { gagLines } from './index'

const kinds = ['slap', 'mock'] as const
const variants = [1, 2] as const
const language = /\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i

test('each new stunt has short, distinct exchanges and correctly gated strong language', () => {
  const heard = new Set<string>()
  for (const kind of kinds) for (const variant of variants) {
    for (const era of ['court', 'medieval', 'modern'] as const) {
      const scripts = gagLines(kind, variant, era)
      assert.ok(scripts.filter(script => !script.language).length >= 6)
      assert.ok(scripts.some(script => script.language))
      for (const script of scripts) {
        const { line, reply } = script
        assert.ok(reply && line.length <= 45 && reply.length <= 48, line)
        assert.equal(language.test(line + ' ' + reply), !!script.language, line)
        for (const text of [line, reply]) {
          assert.ok(text.trim() && text === text.trim(), text)
          assert.ok(!heard.has(text), text)
          heard.add(text)
        }
      }
    }
  }
})

test('changing costume keeps the same speakers and opt-in slots for a seeded pick', () => {
  for (const kind of kinds) for (const variant of variants) {
    const court = gagLines(kind, variant, 'court')
    assert.deepEqual(gagLines(kind, variant, 'festival'), court)
    for (const era of ['medieval', 'modern'] as const) {
      const cues = gagLines(kind, variant, era)
      assert.equal(cues.length, court.length)
      cues.forEach(({ lead, language }, i) => {
        assert.equal(lead, court[i].lead)
        assert.equal(language, court[i].language)
      })
    }
  }
})
