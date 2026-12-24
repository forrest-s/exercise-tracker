import { useState } from 'react'
import FloatingInput from '../FloatingInput'
import RadioGroup from '../RadioGroup'
import { ErrorMessage } from '../QueryStatus'
import NewExerciseForm from './NewExerciseForm'
import PreviousExercises from './PreviousExercises'
import { useAddWorkout } from '../../queries'

const emptyWorkout = { title: '', date: '', duration: '', warmUp: '' }

export default function NewWorkoutForm() {
  const addWorkout = useAddWorkout()
  const [workout, setWorkout] = useState(emptyWorkout)
  const [exercises, setExercises] = useState([])

  const addExercises = added => setExercises(prev => [...prev, ...added])

  function handleChange(event) {
    const { name, value } = event.target
    setWorkout(prev => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const newWorkout = {
      ...workout,
      duration: Number(workout.duration),
      warmUp: workout.warmUp === 'yes',
      exercises: exercises.map(each => each._id)
    }
    addWorkout.mutate(newWorkout, {
      onSuccess: () => {
        setWorkout(emptyWorkout)
        setExercises([])
      }
    })
  }

  return (
    <div className='flex flex-col items-center w-full'>
      <h2 className='mb-2'>Create a new workout</h2>
      <form className='w-full p-2 pt-4 flex flex-col items-center gap-2' onSubmit={handleSubmit}>
        <div className='w-full border-b flex justify-evenly gap-4'>
          <FloatingInput className='w-3/12' label='Title:' name='title' value={workout.title} onChange={handleChange} maxLength={200} required />
          <FloatingInput className='w-3/12' label='Date:' name='date' type='date' value={workout.date} onChange={handleChange} required />
          <FloatingInput className='w-3/12' label='Duration(min):' name='duration' type='number' min='0' step='any' value={workout.duration} onChange={handleChange} required />
          <div>
            warmup:
            <RadioGroup
              name='warmUp'
              options={[['yes', 'Yes'], ['no', 'Next time']]}
              value={workout.warmUp}
              onChange={warmUp => setWorkout(prev => ({ ...prev, warmUp }))}
            />
          </div>
        </div>
        <button className='btn btn-success' disabled={addWorkout.isPending}>Add Workout</button>
        <ErrorMessage error={addWorkout.error} />
        {addWorkout.isSuccess && <p role='status' className='text-success'>Workout added</p>}
      </form>
      <div className='w-full grid grid-cols-2 gap-2'>
        <div className='flex flex-col items-center gap-4 p-2'>
          <PreviousExercises onAdd={addExercises} />
          <NewExerciseForm onAdd={exercise => addExercises([exercise])} />
        </div>
        <div className='flex flex-col items-center gap-2 p-2'>
          <h3>Workout Exercises</h3>
          {exercises.map((each, index) => (
            <div className='collapse collapse-arrow border border-base-300' key={index}>
              <input type='checkbox' aria-label={`Show sets for ${each.name}`} />
              <div className='collapse-title'><h3>{each.name}</h3>Sets: {each.sets.length}</div>
              <ul className='collapse-content'>
                {each.sets.map(set => (
                  <li key={set._id}>reps: {set.reps}{set.weight > 0 && ` | weight: ${set.weight}`}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
