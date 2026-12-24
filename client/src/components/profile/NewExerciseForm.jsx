import { useState } from 'react'
import FloatingInput from '../FloatingInput'
import { ErrorMessage } from '../QueryStatus'
import { categoryIds, useAddExercise, useCatalog } from '../../queries'

// saves a new exercise from the wger catalog, and adds it to the workout
export default function NewExerciseForm({ onAdd }) {
  const addExercise = useAddExercise()
  const [isOpen, setIsOpen] = useState(false)
  const [category, setCategory] = useState('')
  const [exerciseId, setExerciseId] = useState('')
  const [sets, setSets] = useState([])
  const catalog = useCatalog(category)

  function handleCategoryChange(event) {
    setCategory(event.target.value)
    setExerciseId('')
  }

  function updateSet(index, field, value) {
    setSets(prev => prev.map((each, i) => i === index ? { ...each, [field]: value } : each))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const { name, description } = catalog.data.find(each => each.uuid === exerciseId)
    const exercise = {
      name,
      id: exerciseId,
      desc: description,
      category: { title: category, id: categoryIds[category] },
      sets: sets.map(({ reps, weight }, index) => ({ setNum: index + 1, reps: Number(reps), weight: Number(weight) }))
    }
    addExercise.mutate(exercise, {
      onSuccess: saved => {
        onAdd(saved)
        setCategory('')
        setExerciseId('')
        setSets([])
      }
    })
  }

  return (
    <div className='w-full flex flex-col items-center gap-2'>
      <button className='btn btn-outline border-current text-purple-400' aria-expanded={isOpen} onClick={() => setIsOpen(prev => !prev)}>
        Add a new exercise
      </button>
      {isOpen && (
        <form className='w-full flex flex-col items-center gap-2' onSubmit={handleSubmit}>
          <select className='select w-full border-sky-600 capitalize' aria-label='Category' value={category} onChange={handleCategoryChange} required>
            <option value=''>choose category</option>
            {Object.keys(categoryIds).map(each => <option key={each} value={each}>{each}</option>)}
          </select>
          <select className='select w-full border-sky-600' aria-label='Exercise' value={exerciseId} onChange={event => setExerciseId(event.target.value)} required>
            <option value=''>{catalog.isFetching ? 'loading exercises' : 'select an exercise'}</option>
            {catalog.data?.map(each => <option key={each.uuid} value={each.uuid}>{each.name}</option>)}
          </select>
          {catalog.error && (
            <p role='alert' className='alert alert-error'>
              Could not load exercises.
              <button type='button' className='btn btn-xs' onClick={() => catalog.refetch()}>Try again</button>
            </p>
          )}
          <p className='underline underline-offset-4 tracking-widest'>Sets:</p>
          <div className='flex w-10/12 justify-evenly items-center'>
            <button type='button' className='btn btn-xs btn-error' onClick={() => setSets(prev => prev.slice(0, -1))}>Minus</button>
            <span className='badge badge-info badge-lg'>{sets.length}</span>
            <button type='button' className='btn btn-xs btn-success' onClick={() => setSets(prev => [...prev, { reps: '', weight: '' }])}>Plus</button>
          </div>
          <ul className='w-full mt-4'>
            {sets.map((each, index) => (
              <li className='flex gap-2 justify-evenly' key={index}>
                <span className='badge mt-2'>Set #{index + 1}:</span>
                <FloatingInput className='w-4/12' label='Reps:' type='number' min='0' value={each.reps} onChange={event => updateSet(index, 'reps', event.target.value)} required />
                <FloatingInput className='w-4/12' label='Weight(lbs.):' type='number' min='0' step='any' value={each.weight} onChange={event => updateSet(index, 'weight', event.target.value)} />
              </li>
            ))}
          </ul>
          {sets.length > 0 && <button className='btn btn-sm' disabled={addExercise.isPending}>Add Exercise</button>}
          <ErrorMessage error={addExercise.error} />
        </form>
      )}
    </div>
  )
}
