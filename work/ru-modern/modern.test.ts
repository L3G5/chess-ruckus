import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkEra } from '../ru-medieval/eraChecks'
import { medievalRu } from '../ru-medieval'
import { modernRu } from './index'

checkEra('modern', modernRu)

test('The two human casts keep their shared lines and character names', () => {
  for (const [key, text] of Object.entries(modernRu)) {
    if (medievalRu[key]) assert.equal(text, medievalRu[key], key)
  }
})
