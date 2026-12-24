import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import Picture, { Tally } from '../../components/Picture'
import Screen from '../../components/Screen'
import RestClock from './RestClock'
import Stepper from './Stepper'
import { BAR, kinds, lastTime, nextSet, platesPerSide, shortSet } from '../../lifts'

const asText = ({ weight, reps }) => ({ weight: String(weight), reps: String(reps) })

function loadText(kind, weight) {
  if (kind !== 'barbell' || !weight) return null
  if (weight < BAR) return 'Lighter than a 45 lb bar'
  const { plates, rest } = platesPerSide(weight)
  if (!plates.length && !rest) return 'Just the bar'
  return `Each side: ${[...plates, ...(rest ? [`${rest} lb`] : [])].join(' + ')}`
}

export default function LogExercise({ draft, update, exercise, history, onFinish }) {
  const last = lastTime(history, exercise)
  const [set, setSet] = useState(() => asText(nextSet(exercise, last)))
  const [editing, setEditing] = useState(null)
  const [isWeighted, setIsWeighted] = useState(exercise.equipment !== 'bodyweight' || Number(set.weight) > 0)

  const weight = isWeighted ? Number(set.weight) : 0
  const reps = Number(set.reps)
  const showTally = !isWeighted && exercise.sets.every(each => !each.weight)
  const columns = showTally ? 'grid-cols-[2.5rem_1fr_3rem_5rem]' : 'grid-cols-[2.5rem_1fr_1fr_5rem]'

  // changes the current exercise in the draft
  function change(changes, others) {
    update({ exercises: draft.exercises.map(each => each === exercise ? { ...each, ...changes } : each), ...others })
  }

  function showNext(sets) {
    setEditing(null)
    const next = nextSet({ ...exercise, sets }, last)
    setSet(asText(next))
    if (next.weight > 0) setIsWeighted(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const written = { weight, reps }
    const sets = editing === null ? [...exercise.sets, written] : exercise.sets.with(editing, written)
    change({ sets }, editing === null ? { lastSetAt: Date.now() } : {})
    showNext(sets)
  }

  function editSet(index) {
    setEditing(index)
    setSet(asText(exercise.sets[index]))
    if (exercise.sets[index].weight > 0) setIsWeighted(true)
  }

  function eraseSet() {
    const sets = exercise.sets.toSpliced(editing, 1)
    change({ sets })
    showNext(sets)
  }

  function changeKind(event) {
    const equipment = event.target.value
    change({ equipment })
    if (equipment !== 'bodyweight') setIsWeighted(true)
    if (!exercise.sets.length) setSet(asText(nextSet({ ...exercise, equipment }, last)))
  }

  function removeExercise() {
    const exercises = draft.exercises.filter(each => each !== exercise)
    update({ exercises, current: exercises.length - 1 })
  }

  return (
    <Screen
      top={
        <>
          <div className='flex justify-between items-center gap-4'>
            <label className='text-pencil-dim'>
              <span className='sr-only'>Equipment</span>
              <select className='min-h-11 bg-desk' value={exercise.equipment} onChange={changeKind}>
                {kinds.map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}
              </select>
            </label>
            <button className='button-plain text-action' onClick={onFinish}>Finish</button>
          </div>
          <div className='flex flex-wrap justify-between items-baseline gap-x-4 gap-y-1'>
            <h1 className='wrap-anywhere'>{exercise.name}</h1>
            <span className='text-pencil-dim'>{loadText(exercise.equipment, weight)}</span>
          </div>
          <Picture kind={exercise.equipment} weight={weight} reps={reps} />
        </>
      }
    >
      {exercise.sets.length + (last?.sets.length ?? 0) > 0 && (
        <div>
          <div className={`grid ${columns} gap-2 pb-1.5 text-sm text-pencil-dim border-b-2 border-pencil`} aria-hidden='true'>
            <span>Set</span>
            <span>{showTally ? 'Tally' : 'Pounds'}</span>
            <span>Reps</span>
            <span>Last time</span>
          </div>
          <ol>
            {Array.from({ length: Math.max(exercise.sets.length, last?.sets.length ?? 0) }, (_, index) => {
              const done = exercise.sets[index]
              const before = last?.sets[index]
              const row = `w-full grid ${columns} gap-2 items-center min-h-11 text-left`
              const cells = (
                <>
                  <span className='font-semibold'>{index + 1}</span>
                  <span className='written text-xl'>
                    {done && (showTally ? <Tally reps={done.reps} small className='h-7 w-auto' /> : done.weight || 'none')}
                  </span>
                  <span className='written text-xl'>{done?.reps}</span>
                  <span className='text-pencil-dim'>{before && shortSet(before)}</span>
                </>
              )
              return (
                <li key={index} className={`ruled ${index === editing ? 'bg-ink-pale' : ''}`}>
                  {done
                    ? <button className={row} aria-label={`Change set ${index + 1}, ${shortSet(done)}`} onClick={() => editSet(index)}>{cells}</button>
                    : <div className={row}>{cells}</div>}
                </li>
              )
            })}
          </ol>
        </div>
      )}

      <form className='flex flex-col gap-3' onSubmit={handleSubmit}>
        <div className='flex justify-between items-center min-h-8'>
          <span className='font-semibold'>{editing === null ? `Set ${exercise.sets.length + 1}` : `Change set ${editing + 1}`}</span>
          {editing === null
            ? draft.lastSetAt && <RestClock key={draft.lastSetAt} since={draft.lastSetAt} />
            : <button type='button' className='button-plain text-correction' onClick={eraseSet}>Erase it</button>}
        </div>
        <div className='flex gap-2.5'>
          {isWeighted
            ? <Stepper label='weight' unit='lb' step={5} value={set.weight} onChange={value => setSet(prev => ({ ...prev, weight: value }))} />
            : (
              <button type='button' className='flex-1 rounded-lg border-2 border-dashed border-pencil-dim font-semibold' onClick={() => setIsWeighted(true)}>
                Add weight
              </button>
            )}
          <Stepper label='reps' unit='reps' step={1} value={set.reps} onChange={value => setSet(prev => ({ ...prev, reps: value }))} />
        </div>
        <button className='button button-action min-h-14'>{editing === null ? 'Write it down' : 'Save the change'}</button>
        {editing !== null && <button type='button' className='button-plain text-action self-center' onClick={() => showNext(exercise.sets)}>Leave it as it was</button>}
      </form>

      <section className='mt-2 flex flex-col gap-2'>
        <h2>Today</h2>
        <div className='flex flex-wrap gap-2'>
          {draft.exercises.map((each, index) => (
            <button
              key={each.name}
              className={`min-h-11 px-3.5 rounded-lg text-left ${each === exercise ? 'bg-pencil text-paper font-semibold' : 'bg-ink-pale text-ink'}`}
              aria-pressed={each === exercise}
              onClick={() => update({ current: index })}
            >
              {each.name}, {each.sets.length} {each.sets.length === 1 ? 'set' : 'sets'}
            </button>
          ))}
          <button className='button-plain text-action px-2' onClick={() => update({ current: -1 })}>
            <PlusIcon className='size-5' aria-hidden='true' />
            Add exercise
          </button>
        </div>
        {!exercise.sets.length && <button className='button-plain text-correction self-start' onClick={removeExercise}>Remove {exercise.name}</button>}
      </section>
    </Screen>
  )
}
