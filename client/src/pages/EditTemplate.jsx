import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'
import ExercisePicker from './log/ExercisePicker'
import ConfirmButton from '../components/ConfirmButton'
import Screen from '../components/Screen'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { historyOf, isSameExercise } from '../lifts'
import { useDeleteTemplate, useExercises, useSaveTemplate, useTemplates, useWorkouts } from '../queries'

const iconButton = 'size-11 shrink-0 flex items-center justify-center text-action'

function Editor({ id, start }) {
  const navigate = useNavigate()
  const [name, setName] = useState(start.name)
  const [exercises, setExercises] = useState(start.exercises)
  const [isPicking, setIsPicking] = useState(false)
  const workouts = useWorkouts()
  const saved = useExercises()
  const saveTemplate = useSaveTemplate()
  const deleteTemplate = useDeleteTemplate()

  const leave = () => navigate('/templates', { replace: true })

  function add({ name, id, category, equipment }) {
    const added = { name, id, category, equipment }
    if (!exercises.some(each => isSameExercise(each, added))) setExercises([...exercises, added])
    setIsPicking(false)
  }
  // swaps an exercise with the one after it
  const swap = index => setExercises(exercises.toSpliced(index, 2, exercises[index + 1], exercises[index]))

  function handleSubmit(event) {
    event.preventDefault()
    saveTemplate.mutate({ id, name, exercises }, { onSuccess: leave })
  }

  if (isPicking) {
    return (
      <ExercisePicker
        history={historyOf(workouts.data ?? [], saved.data ?? [])}
        historyQuery={workouts.data ? saved : workouts}
        onPick={add}
        onBack={() => setIsPicking(false)}
        backLabel='Back to your template'
      />
    )
  }
  return (
    <Screen
      top={
        <>
          <Link to='/templates' className='button-plain text-action self-start'>All templates</Link>
          <h1>{id ? 'Edit template' : 'New template'}</h1>
        </>
      }
    >
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <label className='font-semibold'>
          Name
          <input className='field mt-1 font-normal' value={name} onChange={event => setName(event.target.value)} placeholder='Push day' maxLength={200} required />
        </label>
        <section>
          <h2 className='pb-2 border-b-2 border-pencil'>Exercises</h2>
          <ol>
            {exercises.map((each, index) => (
              <li key={index} className='ruled min-h-14 flex items-center'>
                <span className='flex-1 min-w-0 font-semibold wrap-anywhere'>{each.name}</span>
                {index > 0 && <button type='button' className={iconButton} aria-label={`Move ${each.name} up`} onClick={() => swap(index - 1)}><ArrowUpIcon className='size-5' aria-hidden='true' /></button>}
                {index < exercises.length - 1
                  ? <button type='button' className={iconButton} aria-label={`Move ${each.name} down`} onClick={() => swap(index)}><ArrowDownIcon className='size-5' aria-hidden='true' /></button>
                  : <span className='size-11 shrink-0' />}
                <button type='button' className={`${iconButton} text-correction`} aria-label={`Remove ${each.name}`} onClick={() => setExercises(exercises.toSpliced(index, 1))}><XMarkIcon className='size-5' aria-hidden='true' /></button>
              </li>
            ))}
          </ol>
          <button type='button' className='button-plain text-action mt-2' onClick={() => setIsPicking(true)}>
            <PlusIcon className='size-5' aria-hidden='true' />
            Add exercise
          </button>
        </section>
        <ErrorMessage error={saveTemplate.error || deleteTemplate.error} />
        <button className='button button-action min-h-14' disabled={!exercises.length || saveTemplate.isPending}>Save template</button>
      </form>
      {id && (
        <ConfirmButton
          label='Delete template'
          title='Delete this template?'
          action='Delete'
          className='button-plain text-correction self-center'
          disabled={deleteTemplate.isPending}
          onConfirm={() => deleteTemplate.mutate(id, { onSuccess: leave })}
        >
          Workouts you did with {start.name} are kept.
        </ConfirmButton>
      )}
    </Screen>
  )
}

export default function EditTemplate() {
  const { templateId } = useParams()
  // a workout to make a template of, see Workout.jsx
  const { state } = useLocation()
  const query = useTemplates()

  if (!templateId) return <Editor start={state?.template ?? { name: '', exercises: [] }} />
  const template = query.data?.find(each => each._id === templateId)
  if (template) return <Editor key={templateId} id={templateId} start={template} />
  return (
    <Screen top={<h1>Edit template</h1>}>
      {query.data ? <p>This template doesn’t exist anymore.</p> : <QueryStatus query={query} />}
      <Link to='/templates' className='button-plain text-action self-start'>All templates</Link>
    </Screen>
  )
}
