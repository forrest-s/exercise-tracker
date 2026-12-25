import { useState } from 'react'
import ExercisePicker from './ExercisePicker'
import FinishForm from './FinishForm'
import LogExercise from './LogExercise'
import { useRest } from './rest'
import { historyOf } from '../../lifts'
import { useExercises, useWorkouts } from '../../queries'

// writes down a new workout, or changes a saved one when there is a savedId
export default function Logbook({ savedId, draft, update, saving, onSave, onDiscard }) {
  // a saved workout opens on its overview
  const [isFinishing, setIsFinishing] = useState(Boolean(savedId))
  const [restTime, changeRestTime] = useRest(savedId ? null : draft.lastSetAt)
  const workouts = useWorkouts()
  const exercises = useExercises()

  const history = historyOf(workouts.data ?? [], exercises.data ?? [])
  // for a saved workout, last time is the time before it
  const past = savedId
    ? (workouts.data ?? []).filter(each => each._id !== savedId && each.date <= draft.date)
    : workouts.data ?? []
  const current = draft.exercises[draft.current]

  function open(index) {
    update({ current: index })
    setIsFinishing(false)
  }

  function addExercise(added) {
    const existing = draft.exercises.findIndex(each => each.name === added.name)
    if (existing >= 0) return update({ current: existing })
    update({
      // the clock starts with the first exercise
      ...(!draft.exercises.length && { startedAt: Date.now() }),
      exercises: [...draft.exercises, { ...added, sets: [] }],
      current: draft.exercises.length
    })
  }

  function backFromPicker() {
    if (savedId) return () => setIsFinishing(true)
    return draft.exercises.length ? () => update({ current: draft.exercises.length - 1 }) : null
  }

  if (isFinishing) {
    return (
      <FinishForm
        isSaved={Boolean(savedId)}
        draft={draft}
        update={update}
        saving={saving}
        onOpen={open}
        onBack={() => setIsFinishing(false)}
        onSave={onSave}
        onDiscard={() => { onDiscard(); setIsFinishing(false) }}
      />
    )
  }
  if (!current) {
    return (
      <ExercisePicker
        history={history}
        historyQuery={workouts.data ? exercises : workouts}
        onPick={addExercise}
        onBack={backFromPicker()}
        hasTemplates={!savedId && !draft.exercises.length}
      />
    )
  }
  return (
    <LogExercise
      // start over with fresh numbers for every exercise, and once last time's sets are known
      key={`${draft.current}-${current.name}-${workouts.isPending || exercises.isPending}`}
      isSaved={Boolean(savedId)}
      draft={draft}
      update={update}
      exercise={current}
      history={savedId ? historyOf(past, []) : history}
      workouts={past}
      restTime={restTime}
      onRestTime={changeRestTime}
      onFinish={() => setIsFinishing(true)}
    />
  )
}
