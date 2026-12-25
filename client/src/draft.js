import { useState } from 'react'
import { toDay } from './dates.js'
import { kindOf } from './lifts.js'
import { loadExercise, storeExercise, systems, units } from './units.js'

// A draft is a workout being logged or edited. It is kept in this browser until it is saved, so locking
// the phone or reloading the page doesn't lose it.

// the workout a user is logging. Each user has their own
export const logPlace = userId => ({ storage: localStorage, key: `workout-draft-${userId}` })
// changes to a saved workout are forgotten when the tab is closed
export const editPlace = workoutId => ({ storage: sessionStorage, key: `workout-edit-${workoutId}` })

export function readDraft({ storage, key }) {
  try {
    const draft = JSON.parse(storage.getItem(key))
    if (!draft || draft.units === units.id) return draft
    // the units were changed since. Drafts from before there was a choice hold pounds and miles
    const from = systems[draft.units] ?? systems.us
    const exercises = draft.exercises.map(each => loadExercise(storeExercise(each, from)))
    return { ...draft, units: units.id, exercises }
  }
  catch {
    return null
  }
}
export const writeDraft = ({ storage, key }, draft) => storage.setItem(key, JSON.stringify(draft))

export const newDraft = () => ({
  units: units.id,
  title: '',
  date: toDay(new Date()),
  startedAt: Date.now(),
  // set once the user changes it, until then it is the time since the start
  duration: null,
  warmUp: false,
  lastSetAt: null,
  current: -1,
  exercises: []
})

// what a draft needs to know about a saved exercise. Some old ones miss a name or the id of their category
export const draftExercise = exercise => ({
  name: exercise.name || 'Exercise',
  id: exercise.id,
  category: exercise.category?.id ? exercise.category : undefined,
  equipment: kindOf(exercise),
  sets: []
})

// a new workout with the same exercises
export const repeatDraft = ({ title, exercises }) => ({
  ...newDraft(),
  title,
  current: exercises.length ? 0 : -1,
  exercises: exercises.map(draftExercise)
})

// a saved workout, to change it
export const editDraft = ({ title, date, duration, warmUp, exercises }) => ({
  ...newDraft(),
  title,
  date,
  duration: String(duration),
  warmUp: Boolean(warmUp),
  current: exercises.length ? 0 : -1,
  exercises: exercises.map(exercise => ({
    ...draftExercise(exercise),
    desc: exercise.desc,
    sets: exercise.sets.map(({ reps, weight, distance, seconds }) => seconds === undefined
      ? { weight: weight || 0, reps: reps || 0 }
      : { distance: distance || 0, seconds })
  }))
})

export function useDraft(place, createDraft) {
  const [draft, setDraft] = useState(() => readDraft(place) || createDraft())

  function update(changes) {
    const next = { ...draft, ...changes }
    writeDraft(place, next)
    setDraft(next)
  }
  function clear() {
    place.storage.removeItem(place.key)
    setDraft(createDraft())
  }
  return [draft, update, clear]
}
