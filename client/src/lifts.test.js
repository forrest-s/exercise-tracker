import { test } from 'node:test'
import assert from 'node:assert/strict'
import { historyOf, improvement, kindOf, lastTime, nextSet, platesPerSide, topSet } from './lifts.js'
import { periodOf, weekStart } from './dates.js'

const exercise = (name, ...sets) => ({ name, sets: sets.map(([weight, reps]) => ({ weight, reps })) })
const workout = (_id, date, ...exercises) => ({ _id, date, exercises })

test('plates per side', () => {
  assert.deepEqual(platesPerSide(265), { plates: [45, 45, 10, 10], rest: 0 })
  assert.deepEqual(platesPerSide(185), { plates: [45, 25], rest: 0 })
  assert.deepEqual(platesPerSide(45), { plates: [], rest: 0 })
  assert.deepEqual(platesPerSide(0), { plates: [], rest: 0 })
  assert.deepEqual(platesPerSide(52), { plates: [2.5], rest: 1 })
})

test('kinds are guessed from the name only when not saved', () => {
  assert.equal(kindOf({ ...exercise('Squat', [100, 5]), equipment: 'machine' }), 'machine')
  assert.equal(kindOf(exercise('Squat', [100, 5])), 'barbell')
  assert.equal(kindOf(exercise('Squat', [0, 20])), 'bodyweight')
  assert.equal(kindOf(exercise('Dumbbell Bench Press', [40, 8])), 'dumbbell')
  assert.equal(kindOf(exercise('Seated Cable Row', [90, 8])), 'machine')
  assert.equal(kindOf(exercise('Lunge', [undefined, 5])), 'bodyweight')
})

test('top set is the heaviest, or the most reps without weight', () => {
  const mixed = workout('1', '2026-12-21', exercise('Dip', [0, 20]), exercise('Deadlift', [245, 5], [265, 3]))
  assert.deepEqual(topSet(mixed), { name: 'Deadlift', kind: 'barbell', weight: 265, reps: 3 })
  assert.equal(topSet(workout('1', '2026-12-21', exercise('Dip', [0, 8], [0, 12]))).reps, 12)
  assert.equal(topSet(workout('1', '2026-12-21')), null)
})

test('improvement compares with earlier workouts only', () => {
  const old = workout('1', '2026-12-14', exercise('Deadlift', [255, 3]))
  const best = workout('2', '2026-12-21', exercise('deadlift', [265, 3]))
  assert.equal(improvement(best, [old, best]), 10)
  assert.equal(improvement(old, [old, best]), 0)
})

test('last time comes from the newest workout', () => {
  const history = historyOf([
    workout('1', '2026-12-14', exercise('Squat', [170, 5])),
    workout('2', '2026-12-19', exercise('Squat', [180, 5]))
  ], [exercise('Curl', [20, 10])])
  assert.equal(lastTime(history, { name: ' squat' }).sets[0].weight, 180)
  assert.ok(lastTime(history, { name: 'Curl' }))
})

test('the next set follows last time until the user changes the weight', () => {
  const last = exercise('Squat', [135, 8], [185, 5], [185, 4])
  const doing = (...sets) => ({ ...exercise('Squat', ...sets), equipment: 'barbell' })
  assert.deepEqual(nextSet(doing(), last), { weight: 135, reps: 8 })
  assert.deepEqual(nextSet(doing([135, 8]), last), { weight: 185, reps: 5 })
  assert.deepEqual(nextSet(doing([145, 8]), last), { weight: 145, reps: 8 })
  assert.deepEqual(nextSet(doing([135, 8], [185, 5], [185, 4]), last), { weight: 185, reps: 4 })
  assert.deepEqual(nextSet(doing(), undefined), { weight: 45, reps: 8 })
})

test('weeks start on Monday', () => {
  assert.equal(weekStart('2026-12-24'), '2026-12-21')
  assert.equal(weekStart('2026-12-27'), '2026-12-21')
  assert.equal(periodOf('2026-12-21', '2026-12-24'), 'This week')
  assert.equal(periodOf('2026-12-20', '2026-12-24'), 'Last week')
  assert.equal(periodOf('2026-12-28', '2026-12-24'), 'Coming up')
  assert.equal(periodOf('2026-11-30', '2026-12-24'), 'November 2026')
})
