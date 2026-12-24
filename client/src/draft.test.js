import { test } from 'node:test'
import assert from 'node:assert/strict'
import { draftExercise, editDraft, repeatDraft } from './draft.js'

const saved = {
  title: 'Mixed day',
  date: '2026-12-21',
  duration: 40,
  exercises: [
    { _id: 'a', name: 'Squat', category: { title: 'legs', id: 9 }, sets: [{ _id: 'x', setNum: 1, reps: 5, weight: 185 }, { _id: 'y', setNum: 2, reps: 5 }] },
    { _id: 'b', name: 'Run', equipment: 'cardio', sets: [{ _id: 'z', setNum: 1, miles: 3, seconds: 1728 }] }
  ]
}

test('editing starts from what was saved', () => {
  const { title, date, duration, warmUp, exercises } = editDraft(saved)
  assert.deepEqual([title, date, duration, warmUp], ['Mixed day', '2026-12-21', '40', false])
  assert.deepEqual(exercises.map(each => [each.name, each.equipment]), [['Squat', 'barbell'], ['Run', 'cardio']])
  assert.deepEqual(exercises[0].sets, [{ weight: 185, reps: 5 }, { weight: 0, reps: 5 }])
  assert.deepEqual(exercises[1].sets, [{ miles: 3, seconds: 1728 }])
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
