import { useState } from 'react'
import LikeButton from '../components/LikeButton'
import Picture from '../components/Picture'
import Screen from '../components/Screen'
import SetList from '../components/SetList'
import { LinkTabs } from '../components/Tabs'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { communityLinks } from './communityLinks'
import { useUser } from '../context/UserContext'
import { shortDay } from '../dates'
import { topSet } from '../lifts'
import { authorOf } from '../samples'
import { useLikeShared, useSharedWorkouts } from '../queries'

function SharedWorkout({ shared: { likeWorkout, sharedWorkout }, userId, disabled, onLike }) {
  const { date, title, duration, warmUp, exercises } = sharedWorkout
  const top = topSet(sharedWorkout)

  return (
    <li className='border-t-2 border-pencil pt-3 pb-5'>
      <div className='flex justify-between items-start gap-4'>
        <div className='min-w-0'>
          <h2 className='wrap-anywhere'>{title}</h2>
          <p className='text-pencil-dim'>{authorOf(sharedWorkout)}, {shortDay(date)}, {duration} min{warmUp && ', warmed up'}</p>
        </div>
        {top && <Picture {...top} small />}
      </div>
      <ul className='mt-2'>
        {exercises.map((exercise, index) => (
          <li key={index} className='ruled py-2'>
            <p className='font-semibold wrap-anywhere'>{exercise.name}</p>
            <SetList sets={exercise.sets} />
          </li>
        ))}
      </ul>
      <LikeButton label={`Like ${title}`} likes={likeWorkout} userId={userId} disabled={disabled} onClick={onLike} />
    </li>
  )
}

export default function SharedWorkouts() {
  const { user } = useUser()
  const query = useSharedWorkouts()
  const likeShared = useLikeShared()
  const [onlyLiked, setOnlyLiked] = useState(false)

  const shown = (query.data ?? [])
    .filter(each => !onlyLiked || each.likeWorkout.includes(user._id))
    .toSorted((a, b) => String(b.sharedOn).localeCompare(String(a.sharedOn)))

  return (
    <Screen
      top={
        <>
          <h1>Community</h1>
          <LinkTabs label='Community' links={communityLinks} />
        </>
      }
    >
      <label className='flex items-center gap-3 min-h-11 self-start'>
        <input type='checkbox' className='size-6 accent-action' checked={onlyLiked} onChange={event => setOnlyLiked(event.target.checked)} />
        Only workouts I like
      </label>
      <ErrorMessage error={likeShared.error} />
      {!query.data && <QueryStatus query={query} />}
      {query.data && !shown.length && (
        <p>{onlyLiked ? 'You haven’t liked any workouts yet.' : 'No shared workouts yet. Open one of yours to share it.'}</p>
      )}
      <ul className='flex flex-col gap-4'>
        {shown.map(each => (
          <SharedWorkout key={each._id} shared={each} userId={user._id} disabled={likeShared.isPending} onLike={() => likeShared.mutate(each._id)} />
        ))}
      </ul>
    </Screen>
  )
}
