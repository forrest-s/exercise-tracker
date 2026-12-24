import { useState } from 'react'
import { toDay } from './dates'

// The workout being logged is kept in this browser until it is saved, so locking the phone or
// reloading the page doesn't lose it. Each user has their own.
const keyFor = userId => `workout-draft-${userId}`

export function readDraft(userId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId)))
  }
  catch {
    return null
  }
}

export const newDraft = () => ({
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

export function useDraft(userId) {
  const [draft, setDraft] = useState(() => readDraft(userId) || newDraft())

  function update(changes) {
    const next = { ...draft, ...changes }
    localStorage.setItem(keyFor(userId), JSON.stringify(next))
    setDraft(next)
  }
  function clear() {
    localStorage.removeItem(keyFor(userId))
    setDraft(newDraft())
  }
  return [draft, update, clear]
}
