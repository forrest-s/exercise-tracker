import { test } from 'node:test'
import assert from 'node:assert/strict'
import { authorOf, sampleId } from './samples.js'

test('only sample users are labeled', () => {
  assert.equal(sampleId(0), '5a4d504c4500000000000001')
  assert.equal(sampleId(11).length, 24)
  assert.equal(authorOf({ user: sampleId(0), username: 'maya' }), 'maya (sample user)')
  assert.equal(authorOf({ user: '64f16badb555de003ee99e9a', username: 'maya' }), 'maya')
  // some old posts have no user
  assert.equal(authorOf({ username: 'maya' }), 'maya')
})
