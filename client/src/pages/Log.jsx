import { useState } from 'react'
import { useNavigate } from 'react-router'
import ExercisePicker from './log/ExercisePicker'
import FinishForm from './log/FinishForm'
import LogExercise from './log/LogExercise'
import { useUser } from '../context/UserContext'
import { useDraft } from '../draft'
import { historyOf } from '../lifts'
import { useExercises, useWorkouts } from '../queries'

export default function Log() {
  const { user } = useUser()
  const navigate = useNavigate()
  const [draft, update, clear] = useDraft(user._id)
  const [isFinishing, setIsFinishing] = useState(false)
  const workouts = useWorkouts()
  const exercises = useExercises()

  const history = historyOf(workouts.data ?? [], exercises.data ?? [])
  const current = draft.exercises[draft.current]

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

  if (isFinishing) {
    return (
      <FinishForm
        draft={draft}
        update={update}
        onBack={() => setIsFinishing(false)}
        onDiscard={() => { clear(); setIsFinishing(false) }}
        onSaved={workout => { clear(); navigate(`/workouts/${workout._id}`, { replace: true }) }}
      />
    )
  }
  if (!current) {
    return (
      <ExercisePicker
        history={history}
        historyQuery={workouts.data ? exercises : workouts}
        onPick={addExercise}
        onBack={draft.exercises.length ? () => update({ current: draft.exercises.length - 1 }) : null}
      />
    )
  }
  return (
    <LogExercise
      // start over with fresh numbers for every exercise, and once last time's sets are known
      key={`${current.name}-${workouts.isPending || exercises.isPending}`}
      draft={draft}
      update={update}
      exercise={current}
      history={history}
      workouts={workouts.data ?? []}
      onFinish={() => setIsFinishing(true)}
    />
  )
}
