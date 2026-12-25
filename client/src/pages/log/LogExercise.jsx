import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import ConfirmButton from '../../components/ConfirmButton'
import Picture, { Tally } from '../../components/Picture'
import Screen from '../../components/Screen'
import CardioTable from './CardioTable'
import RestClock from './RestClock'
import { prepareSound } from './rest'
import Stepper from './Stepper'
import { shortDay } from '../../dates'
import { earlierCardio, kinds, lastTime, nextSet, pace, platesPerSide, shortSet } from '../../lifts'
import { units } from '../../units'

const EARLIER = 3

// what is in the number fields for a set
const asText = ({ weight, reps, distance, seconds }) => seconds === undefined
  ? { load: String(weight), reps: String(reps) }
  : { load: String(distance), minutes: String(Math.floor(seconds / 60)), seconds: String(seconds % 60) }

// bodyweight sets and cardio only show the weight or distance once there is one
const needsLoad = (equipment, { weight, distance }) =>
  !['bodyweight', 'cardio'].includes(equipment) || (weight || distance || 0) > 0

function loadText(kind, weight) {
  if (kind !== 'barbell' || !weight) return null
  if (weight < units.bar) return `Lighter than a ${units.bar} ${units.weight} bar`
  const { plates, rest } = platesPerSide(weight)
  if (!plates.length && !rest) return 'Just the bar'
  return `Each side: ${[...plates, ...(rest ? [`${rest} ${units.weight}`] : [])].join(' + ')}`
}

export default function LogExercise({ isSaved, draft, update, exercise, history, workouts, restTime, onRestTime, onFinish }) {
  const isCardio = exercise.equipment === 'cardio'
  const last = lastTime(history, exercise)
  const [set, setSet] = useState(() => asText(nextSet(exercise, last)))
  const [editing, setEditing] = useState(null)
  const [hasLoad, setHasLoad] = useState(() => needsLoad(exercise.equipment, nextSet(exercise, last)))

  const load = hasLoad ? Number(set.load) : 0
  const written = isCardio
    ? { distance: load, seconds: Number(set.minutes) * 60 + Number(set.seconds) }
    : { weight: load, reps: Number(set.reps) }
  const isEmpty = isCardio && !written.distance && !written.seconds
  const showTally = !hasLoad && exercise.sets.every(each => !each.weight)
  const columns = showTally ? 'grid-cols-[2.5rem_1fr_3rem_5rem]' : 'grid-cols-[2.5rem_1fr_1fr_5rem]'
  const note = isCardio ? pace(written) && `${pace(written)} ${units.pace}` : loadText(exercise.equipment, load)
  const earlier = isCardio ? earlierCardio(workouts, exercise).slice(0, EARLIER) : []
  const field = name => ({ value: set[name], onChange: value => setSet(prev => ({ ...prev, [name]: value })) })

  // changes the current exercise in the draft
  function change(changes, others) {
    update({ exercises: draft.exercises.map(each => each === exercise ? { ...each, ...changes } : each), ...others })
  }

  function show(next) {
    setSet(asText(next))
    if (needsLoad(exercise.equipment, next)) setHasLoad(true)
  }

  function showNext(sets) {
    setEditing(null)
    show(nextSet({ ...exercise, sets }, last))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (restTime) prepareSound()
    const sets = editing === null ? [...exercise.sets, written] : exercise.sets.with(editing, written)
    change({ sets }, editing === null ? { lastSetAt: Date.now() } : {})
    showNext(sets)
  }

  function editSet(index) {
    setEditing(index)
    show(exercise.sets[index])
  }

  function eraseSet() {
    const sets = exercise.sets.toSpliced(editing, 1)
    change({ sets })
    showNext(sets)
  }

  function changeKind(event) {
    const equipment = event.target.value
    change({ equipment })
    if (exercise.sets.length) {
      if (needsLoad(equipment, {})) setHasLoad(true)
      return
    }
    const changed = { ...exercise, equipment }
    const next = nextSet(changed, lastTime(history, changed))
    setSet(asText(next))
    setHasLoad(needsLoad(equipment, next))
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
                {kinds
                  // lifts and cardio write down different numbers, so it's one or the other after the first set
                  .filter(([kind]) => !exercise.sets.length || (kind === 'cardio') === isCardio)
                  .map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}
              </select>
            </label>
            <button className='button-plain text-action' onClick={onFinish}>{isSaved ? 'Done' : 'Finish'}</button>
          </div>
          <div className='flex flex-wrap justify-between items-baseline gap-x-4 gap-y-1'>
            <h1 className='wrap-anywhere'>{exercise.name}</h1>
            <span className='text-pencil-dim'>{note}</span>
          </div>
          <Picture kind={exercise.equipment} {...written} />
        </>
      }
    >
      {isCardio && exercise.sets.length > 0 && (
        <CardioTable
          first='Set'
          rows={exercise.sets.map((each, index) => ({ ...each, label: index + 1, isEditing: index === editing, onEdit: () => editSet(index) }))}
        />
      )}
      {!isCardio && exercise.sets.length + (last?.sets.length ?? 0) > 0 && (
        <div>
          <div className={`grid ${columns} gap-2 pb-1.5 text-sm text-pencil-dim border-b-2 border-pencil`} aria-hidden='true'>
            <span>Set</span>
            <span className='first-letter:uppercase'>{showTally ? 'tally' : units.weightName}</span>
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
            ? !isSaved && <RestClock since={draft.lastSetAt} restTime={restTime} onChange={onRestTime} />
            : <button type='button' className='button-plain text-correction' onClick={eraseSet}>Erase it</button>}
        </div>
        <div className='flex flex-wrap gap-2.5'>
          {hasLoad
            ? <Stepper {...(isCardio ? { label: 'distance', unit: units.distanceName, step: units.distanceStep } : { label: 'weight', unit: units.weight, step: units.weightStep })} {...field('load')} />
            : (
              <button type='button' className='flex-1 min-h-14 rounded-lg border-2 border-dashed border-pencil-dim font-semibold' onClick={() => setHasLoad(true)}>
                {isCardio ? 'Add distance' : 'Add weight'}
              </button>
            )}
          {isCardio
            ? (
              <div className='basis-full flex gap-2.5'>
                <Stepper label='minutes' unit='min' step={1} {...field('minutes')} />
                <Stepper label='seconds' unit='sec' step={5} {...field('seconds')} />
              </div>
            )
            : <Stepper label='reps' unit='reps' step={1} {...field('reps')} />}
        </div>
        <button className='button button-action min-h-14' disabled={isEmpty}>{editing === null ? 'Write it down' : 'Save the change'}</button>
        {editing !== null && <button type='button' className='button-plain text-action self-center' onClick={() => showNext(exercise.sets)}>Leave it as it was</button>}
      </form>

      {earlier.length > 0 && (
        <section className='mt-2 flex flex-col gap-2'>
          <h2>Earlier</h2>
          <CardioTable first='Date' rows={earlier.map(each => ({ ...each, label: shortDay(each.date) }))} />
        </section>
      )}

      <section className='mt-2 flex flex-col gap-2'>
        <h2>{isSaved ? 'This workout' : 'Today'}</h2>
        <div className='flex flex-wrap gap-2'>
          {draft.exercises.map((each, index) => (
            <button
              key={index}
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
        {exercise.sets.length
          ? (
            <ConfirmButton label={`Remove ${exercise.name}`} title='Remove this exercise?' action='Remove' className='button-plain text-correction self-start text-left' onConfirm={removeExercise}>
              {exercise.name} and its sets will be taken out of this workout.
            </ConfirmButton>
          )
          : <button className='button-plain text-correction self-start text-left' onClick={removeExercise}>Remove {exercise.name}</button>}
      </section>
    </Screen>
  )
}
