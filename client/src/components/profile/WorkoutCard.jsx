import { useNavigate, useParams } from 'react-router'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { ErrorMessage, QueryStatus } from '../QueryStatus'
import { useDeleteWorkout, useSetShared, useWorkout } from '../../queries'

export default function WorkoutCard() {
  const { workoutId } = useParams()
  const navigate = useNavigate()
  const query = useWorkout(workoutId)
  const setShared = useSetShared()
  const deleteWorkout = useDeleteWorkout()

  if (!query.data) return <QueryStatus query={query} />

  const { title, date, duration, warmUp, exercises, shared: { isShared } } = query.data

  return (
    <>
      <ErrorMessage error={setShared.error || deleteWorkout.error} />
      <h2>{title}</h2>
      <div className='flex w-full justify-between items-center px-2'>
        <p className='text-xl'>{date}</p>
        <p>{duration} minutes</p>
        <p>Warm up: {warmUp ? 'Successful' : 'Next time!'}</p>
        <button
          className='btn btn-xs btn-outline btn-error'
          disabled={deleteWorkout.isPending}
          onClick={() => deleteWorkout.mutate(workoutId, { onSuccess: () => navigate('/profile/workouts') })}
        >
          <XMarkIcon className='h-4 w-4' />
          Delete
        </button>
      </div>
      <div className='w-full flex flex-col items-center'>
        {exercises.map((each, index) => (
          <div className='collapse w-full rounded-none border-b' key={index}>
            <input type='checkbox' aria-label={`Show sets for ${each.name}`} />
            <div className='collapse-title flex justify-between'>
              <h3>{each.name}</h3>
              <div className='flex w-7/12 justify-evenly items-center'>
                <span className='border rounded-sm border-violet-600 text-violet-300 bg-violet-900 px-1.5'>{each.category?.title}</span>
                <span className='badge badge-outline'>{each.sets.length} {each.sets.length === 1 ? 'set' : 'sets'}</span>
              </div>
            </div>
            <ul className='collapse-content flex flex-wrap gap-2 justify-evenly'>
              {each.sets.map(set => (
                <li key={set._id} className='flex items-center gap-2'>
                  reps: {set.reps}
                  {set.weight > 0 && <span className='badge badge-info'>weight: {set.weight}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <button
          className={`btn btn-sm mt-3 ${isShared ? 'text-red-400 border-red-900' : 'text-green-400 border-green-900'}`}
          disabled={setShared.isPending}
          onClick={() => setShared.mutate({ id: workoutId, isShared: !isShared })}
        >
          {isShared ? 'Make Workout Private' : 'Share Workout'}
        </button>
      </div>
    </>
  )
}
