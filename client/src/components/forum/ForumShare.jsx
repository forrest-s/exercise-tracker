import { useState } from 'react'
import { HandThumbUpIcon, UserCircleIcon } from '@heroicons/react/24/solid'
import RadioGroup from '../RadioGroup'
import { ErrorMessage, QueryStatus } from '../QueryStatus'
import { useUser } from '../../context/UserContext'
import { useLikeShared, useSharedWorkouts } from '../../queries'

function SharedWorkout({ shared: { _id, likeWorkout, sharedWorkout }, onLike }) {
  const { date, title, username, duration, warmUp, exercises } = sharedWorkout

  return (
    <div className='p-1'>
      <div className='flex justify-between items-center w-full border-b-2 border-sky-700'>
        <h3>{date}</h3>
        <h3>{title}</h3>
        <h3 className='flex gap-1 items-center'><UserCircleIcon className='h-5 w-5 text-sky-300' />{username}</h3>
        <h3>{duration} mins</h3>
        <span>{warmUp ? 'Warmed up' : 'no warm up'}</span>
        <button className='btn btn-xs' aria-label='Like workout' onClick={() => onLike(_id)}>
          <HandThumbUpIcon className='h-4 w-4' />
          {likeWorkout.length}
        </button>
      </div>
      <div className='flex flex-wrap gap-5 p-1.5'>
        {exercises.map((exercise, index) => (
          <div key={index}>
            <p>{exercise.name}</p>
            <p>reps:</p>
            <ul>
              {exercise.sets.map(set => <li key={set._id}>{set.weight > 0 ? `${set.reps} : ${set.weight}` : set.reps}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ForumShare() {
  const { user } = useUser()
  const query = useSharedWorkouts()
  const likeShared = useLikeShared()
  const [filter, setFilter] = useState('all')

  if (!query.data) return <QueryStatus query={query} />

  const shown = filter === 'liked' ? query.data.filter(each => each.likeWorkout.includes(user._id)) : query.data

  return (
    <div className='w-full'>
      <div className='flex justify-evenly items-center'>
        <h1>All Shared Workouts</h1>
        <RadioGroup name='filter' options={[['all', 'All'], ['liked', 'Liked']]} value={filter} onChange={setFilter} />
      </div>
      <ErrorMessage error={likeShared.error} />
      {!shown.length && <p className='text-center'>{filter === 'liked' ? 'no liked workouts yet' : 'add a workout to share'}</p>}
      {shown.map(each => <SharedWorkout key={each._id} shared={each} onLike={likeShared.mutate} />)}
    </div>
  )
}
