import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchByName } from './catalog.js'

const list = ['Bent Over Row', 'Narrow Push-Up', 'Rowing Machine', 'Seated Cable Row', 'Squat'].map(name => ({ name }))
const search = text => searchByName(list, text).map(each => each.name)

test('searching puts the best matches first', () => {
  assert.deepEqual(search('row'), ['Rowing Machine', 'Bent Over Row', 'Seated Cable Row', 'Narrow Push-Up'])
  assert.deepEqual(search(' ROW  cable '), ['Seated Cable Row'])
  assert.deepEqual(search('push up'), ['Narrow Push-Up'])
  assert.deepEqual(search('curl'), [])
  assert.equal(search('  ').length, list.length)
  assert.deepEqual(searchByName([{ sets: [] }], 'row'), [])
})
