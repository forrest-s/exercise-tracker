import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSet, storeSet, systems } from './units.js'

const { us, metric } = systems

test('kilograms and kilometers are stored as pounds and miles', () => {
  assert.ok(Math.abs(storeSet({ weight: 60, reps: 5 }, metric).weight - 132.277) < .001)
  assert.ok(Math.abs(storeSet({ distance: 5, seconds: 1500 }, metric).miles - 3.10686) < .001)
  assert.deepEqual(loadSet({ weight: 135, reps: 5 }, metric), { weight: 61.23, reps: 5 })
  assert.deepEqual(loadSet({ miles: 3.1, seconds: 1500 }, us), { distance: 3.1, seconds: 1500 })
  assert.deepEqual(storeSet({ weight: 135, reps: 5 }, us), { weight: 135, reps: 5 })
})

test('editing in other units changes nothing', () => {
  for (let weight = 0; weight <= 600; weight += 2.5) {
    assert.equal(storeSet(loadSet({ weight }, metric), metric).weight, weight)
  }
  for (let hundredths = 0; hundredths <= 3000; hundredths++) {
    const miles = hundredths / 100
    assert.equal(storeSet(loadSet({ miles }, metric), metric).miles, miles)
  }
  for (let quarters = 0; quarters <= 1200; quarters++) {
    const weight = quarters / 4
    assert.equal(loadSet(storeSet({ weight }, metric), metric).weight, weight)
    // also after somebody edited it in pounds
    const { weight: pounds } = loadSet(storeSet({ weight }, metric), us)
    assert.equal(loadSet({ weight: pounds }, metric).weight, weight)
    const distance = quarters / 10
    assert.equal(loadSet(storeSet({ distance }, metric), metric).distance, distance)
  }
})
