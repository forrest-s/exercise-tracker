import { useState } from 'react'
import ConfirmButton from '../../components/ConfirmButton'
import Screen from '../../components/Screen'
import { ErrorMessage } from '../../components/QueryStatus'
import { shortSet } from '../../lifts'
import { useAddWorkout } from '../../queries'

const LONGEST_MINUTES = 6 * 60

// minutes since the start, unless the workout was clearly left open. Cardio is often written down
// afterwards, so it is never less than the time spent on that
function guessMinutes({ startedAt, exercises }) {
  const cardio = exercises.flatMap(each => each.sets).reduce((sum, set) => sum + (set.seconds || 0), 0)
  const elapsed = Math.round((Date.now() - startedAt) / 60000)
  const minutes = Math.max(1, Math.round(cardio / 60), elapsed > LONGEST_MINUTES ? 0 : elapsed)
  return elapsed > LONGEST_MINUTES && !cardio ? '' : String(minutes)
}

export default function FinishForm({ draft, update, onBack, onDiscard, onSaved }) {
  const addWorkout = useAddWorkout()
  const [guess] = useState(() => guessMinutes(draft))
  const duration = draft.duration ?? guess
  const done = draft.exercises.filter(each => each.sets.length)

  function handleSubmit(event) {
    event.preventDefault()
    addWorkout.mutate({
      title: draft.title,
      date: draft.date,
      duration: Number(duration),
      warmUp: draft.warmUp,
      exercises: done.map(({ sets, ...exercise }) => ({
        ...exercise,
        sets: sets.map((set, index) => ({ ...set, setNum: index + 1 }))
      }))
    }, { onSuccess: onSaved })
  }

  return (
    <Screen
      top={
        <>
          <button className='button-plain text-action self-start' onClick={onBack}>Back to your workout</button>
          <h1>Finish your workout</h1>
        </>
      }
    >
      <ul>
        {done.map(each => (
          <li key={each.name} className='ruled py-2'>
            <span className='block font-semibold wrap-anywhere'>{each.name}</span>
            <span className='written text-lg'>{each.sets.map(shortSet).join(', ')}</span>
          </li>
        ))}
      </ul>
      {!done.length && <p>Write down at least one set before you save.</p>}
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <label className='font-semibold'>
          Name
          <input className='field mt-1 font-normal' value={draft.title} onChange={event => update({ title: event.target.value })} placeholder='Leg day' maxLength={200} required />
        </label>
        <div className='flex gap-3'>
          <label className='flex-1 min-w-0 font-semibold'>
            Date
            <input className='field mt-1 font-normal' type='date' value={draft.date} onChange={event => update({ date: event.target.value })} required />
          </label>
          <label className='flex-1 min-w-0 font-semibold'>
            Minutes
            <input className='field mt-1 font-normal' type='number' inputMode='numeric' min='0' step='any' value={duration} onChange={event => update({ duration: event.target.value })} required />
          </label>
        </div>
        <label className='flex items-center gap-3 min-h-11'>
          <input type='checkbox' className='size-6 accent-action' checked={draft.warmUp} onChange={event => update({ warmUp: event.target.checked })} />
          I warmed up
        </label>
        <ErrorMessage error={addWorkout.error} />
        <button className='button button-action min-h-14' disabled={!done.length || addWorkout.isPending}>Save workout</button>
      </form>
      <ConfirmButton label='Discard workout' title='Discard this workout?' action='Discard' className='button-plain text-correction self-center' onConfirm={onDiscard}>
        The sets you wrote down today won’t be saved.
      </ConfirmButton>
    </Screen>
  )
}
