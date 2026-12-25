import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allProgress, axisTicks, progressOf } from './progress.js'

const lift = (name, ...sets) => ({ name, sets: sets.map(([weight, reps]) => ({ weight, reps })) })
const cardio = (name, ...sets) => ({ name, equipment: 'cardio', sets: sets.map(([distance, seconds]) => ({ distance, seconds })) })
const workout = (_id, date, ...exercises) => ({ _id, date, title: _id, exercises })
const texts = ({ records }) => records.map(each => [each.text, each.session.id])

test('records of a lift', () => {
  const progress = progressOf([
    workout('c', '2026-12-21', lift('Squat', [185, 5], [135, 30])),
    workout('a', '2026-12-07', lift('squat ', [185, 3], [135, 10])),
    workout('b', '2026-12-14', lift('Squat', [0, 0], [180, 10]), lift('Dip', [0, 9]))
  ], 'SQUAT')
  assert.deepEqual(progress.sessions.map(each => each.id), ['a', 'b', 'c'])
  // more reps win at the same weight, and 30 reps are too many to estimate from
  assert.deepEqual(texts(progress), [['185 lb × 5', 'c'], ['240 lb', 'b'], ['4,975 lb', 'c']])
  assert.equal(progress.top.kind, 'barbell')
})

test('the first of equal records counts', () => {
  const progress = progressOf([workout('b', '2026-12-14', lift('Dip', [0, 9])), workout('a', '2026-12-07', lift('Dip', [0, 9]))], 'Dip')
  assert.deepEqual(texts(progress), [['9 reps', 'a'], ['9 reps', 'a']])
})

test('records of cardio, where a lower pace is better', () => {
  const progress = progressOf([
    workout('a', '2026-12-07', cardio('Run', [1, 500], [1, 500])),
    workout('b', '2026-12-14', cardio('Run', [3, 1728])),
    workout('old', '2022-03-01', lift('Run', [0, 30]))
  ], 'Run')
  assert.deepEqual(texts(progress), [['3 mi in 28:48', 'b'], ['28:48', 'b'], ['8:20 per mile over 2 mi', 'a']])
  const row = progressOf([workout('a', '2026-12-07', cardio('Row', [0, 1200]))], 'Row')
  assert.deepEqual(row.measures.map(each => each.key), ['time'])
})

test('exercises without a set that counts have no progress', () => {
  const workouts = [workout('a', '2026-12-07', lift('Squat', [100, 5]), lift('Curl', [20, 0]), lift('Plank'))]
  assert.deepEqual(allProgress(workouts).map(each => each.name), ['Squat'])
  assert.equal(progressOf(workouts, 'Unknown'), null)
})

test('axis ticks are round and include every value', () => {
  const whole = { smallest: 1 }
  assert.deepEqual(axisTicks([155, 265], whole), [150, 200, 250, 300])
  assert.deepEqual(axisTicks([8, 9], whole), [8, 9])
  assert.deepEqual(axisTicks([185], whole), [184, 185, 186])
  assert.deepEqual(axisTicks([2.5, 3.1], { smallest: .1 }), [2.4, 2.6, 2.8, 3, 3.2])
  assert.deepEqual(axisTicks([552, 580], { smallest: 5, isTime: true }), [550, 560, 570, 580])
})
