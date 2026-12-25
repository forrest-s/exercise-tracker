import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import ConfirmButton from '../../components/ConfirmButton'
import Screen from '../../components/Screen'
import { ErrorMessage } from '../../components/QueryStatus'
import { shortSet } from '../../lifts'

const LONGEST_MINUTES = 6 * 60

// minutes since the start, unless the workout was clearly left open. Cardio is often written down
// afterwards, so it is never less than the time spent on that
function guessMinutes({ startedAt, exercises }) {
  const cardio = exercises.flatMap(each => each.sets).reduce((sum, set) => sum + (set.seconds || 0), 0)
  const elapsed = Math.round((Date.now() - startedAt) / 60000)
  const minutes = Math.max(1, Math.round(cardio / 60), elapsed > LONGEST_MINUTES ? 0 : elapsed)
  return elapsed > LONGEST_MINUTES && !cardio ? '' : String(minutes)
}

// what was written down, and the details to save it with
export default function FinishForm({ isSaved, draft, update, saving, onOpen, onBack, onSave, onDiscard }) {
  const [guess] = useState(() => guessMinutes(draft))
  const duration = draft.duration ?? guess
  // exercises without sets stay out of a new workout, but an old one can have them
  const done = draft.exercises.filter(each => isSaved || each.sets.length)

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      title: draft.title,
      date: draft.date,
      duration: Number(duration),
      warmUp: draft.warmUp,
      exercises: done.map(({ sets, ...exercise }) => ({
        ...exercise,
        sets: sets.map((set, index) => ({ ...set, setNum: index + 1 }))
      }))
    })
  }

  return (
    <Screen
      top={
        <>
          {!isSaved && <button className='button-plain text-action self-start' onClick={onBack}>Back to your workout</button>}
          <h1>{isSaved ? 'Edit workout' : 'Finish your workout'}</h1>
        </>
      }
    >
      <ul>
        {done.map(each => (
          <li key={draft.exercises.indexOf(each)} className='ruled'>
            <button className='w-full min-h-14 py-2 flex items-center gap-4 text-left hover:bg-ink-pale/50' onClick={() => onOpen(draft.exercises.indexOf(each))}>
              <span className='flex-1 min-w-0'>
                <span className='block font-semibold wrap-anywhere'>{each.name}</span>
                {each.sets.length
                  ? <span className='written text-lg'>{each.sets.map(shortSet).join(', ')}</span>
                  : <span className='text-pencil-dim'>No sets written down</span>}
              </span>
              <span className='text-action font-semibold'>Change</span>
            </button>
          </li>
        ))}
      </ul>
      {isSaved && (
        <button className='button-plain text-action self-start' onClick={() => onOpen(-1)}>
          <PlusIcon className='size-5' aria-hidden='true' />
          Add exercise
        </button>
      )}
      {!isSaved && !done.length && <p>Write down at least one set before you save.</p>}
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
        <ErrorMessage error={saving.error} />
        {!isSaved && saving.error && <p>Your sets are kept on this device until you save or discard them.</p>}
        <button className='button button-action min-h-14' disabled={(!isSaved && !done.length) || saving.isPending}>{isSaved ? 'Save changes' : 'Save workout'}</button>
      </form>
      <ConfirmButton
        label={isSaved ? 'Discard changes' : 'Discard workout'}
        title={isSaved ? 'Discard your changes?' : 'Discard this workout?'}
        action='Discard'
        className='button-plain text-correction self-center'
        onConfirm={onDiscard}
      >
        {isSaved ? 'The workout stays as it was before you edited it.' : 'The sets you wrote down today won’t be saved.'}
      </ConfirmButton>
    </Screen>
  )
}
