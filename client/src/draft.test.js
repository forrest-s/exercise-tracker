import { test } from 'node:test'
import assert from 'node:assert/strict'
import { draftExercise, editDraft, repeatDraft, readDraft } from './draft.js'

const saved = {
  title: 'Mixed day',
  date: '2026-12-21',
  duration: 40,
  exercises: [
    { _id: 'a', name: 'Squat', category: { title: 'legs', id: 9 }, sets: [{ _id: 'x', setNum: 1, reps: 5, weight: 185 }, { _id: 'y', setNum: 2, reps: 5 }] },
    { _id: 'b', name: 'Run', equipment: 'cardio', sets: [{ _id: 'z', setNum: 1, distance: 3, seconds: 1728 }] }
  ]
}

test('editing starts from what was saved', () => {
  const { title, date, duration, warmUp, exercises } = editDraft(saved)
  assert.deepEqual([title, date, duration, warmUp], ['Mixed day', '2026-12-21', '40', false])
  assert.deepEqual(exercises.map(each => [each.name, each.equipment]), [['Squat', 'barbell'], ['Run', 'cardio']])
  assert.deepEqual(exercises[0].sets, [{ weight: 185, reps: 5 }, { weight: 0, reps: 5 }])
  assert.deepEqual(exercises[1].sets, [{ distance: 3, seconds: 1728 }])
})

test('repeating keeps the exercises but not the sets', () => {
  const draft = repeatDraft(saved)
  assert.equal(draft.title, 'Mixed day')
  assert.equal(draft.duration, null)
  assert.deepEqual(draft.exercises.map(each => [each.name, each.equipment, each.sets.length]), [['Squat', 'barbell', 0], ['Run', 'cardio', 0]])
})

test('old exercises without a name or category id can still be saved', () => {
  const { name, category } = draftExercise({ category: { title: 'legs' }, sets: [] })
  assert.deepEqual([name, category], ['Exercise', undefined])
})

test('drafts in other units are converted, also those from before there was a choice', () => {
  const read = draft => readDraft({ key: 'draft', storage: { getItem: () => JSON.stringify(draft) } })
  const old = read({ title: 'Old', exercises: [{ name: 'Run', sets: [{ miles: 3, seconds: 1500 }] }, { name: 'Squat', sets: [{ weight: 135, reps: 5 }] }] })
  assert.equal(old.units, 'us')
  assert.deepEqual(old.exercises.map(each => each.sets), [[{ distance: 3, seconds: 1500 }], [{ weight: 135, reps: 5 }]])
  const metric = read({ units: 'metric', exercises: [{ name: 'Squat', sets: [{ weight: 60, reps: 5 }] }] })
  assert.deepEqual(metric.exercises[0].sets, [{ weight: 132.28, reps: 5 }])
  assert.equal(read(null), null)
})
