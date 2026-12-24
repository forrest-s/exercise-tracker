import { useNavigate, useParams } from 'react-router'
import ConfirmButton from '../components/ConfirmButton'
import Picture from '../components/Picture'
import Screen from '../components/Screen'
import SetList from '../components/SetList'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { useUser } from '../context/UserContext'
import { longDay } from '../dates'
import { describeSet, topSet } from '../lifts'
import { useDeleteWorkout, useSetShared, useWorkout } from '../queries'

export default function Workout() {
  const { workoutId } = useParams()
  const navigate = useNavigate()
  const { user } = useUser()
  const query = useWorkout(workoutId)
  const setShared = useSetShared()
  const deleteWorkout = useDeleteWorkout()

  if (!query.data) return <Screen top={<h1>Workout</h1>}><QueryStatus query={query} /></Screen>

  const { title, date, duration, warmUp, exercises, username, shared: { isShared } } = query.data
  const isMine = query.data.user === user._id
  const top = topSet(query.data)

  return (
    <Screen
      top={
        <>
          <div>
            <h1 className='wrap-anywhere'>{title}</h1>
            <p className='mt-2 text-pencil-dim'>
              {longDay(date)}, {duration} min{warmUp && ', warmed up'}
              {!isMine && <><br />By {username}</>}
            </p>
          </div>
          {top && (
            <>
              <Picture {...top} />
              <p className='text-pencil-dim'>{top.kind === 'cardio' ? 'Longest' : 'Top set'}: {describeSet(top)}{top.weight > 0 && ` for ${top.reps}`}</p>
            </>
          )}
        </>
      }
    >
      <ErrorMessage error={setShared.error || deleteWorkout.error} />
      {!exercises.length && <p>No exercises were written down.</p>}
      {exercises.map((each, index) => (
        <section key={index} className='ruled pb-3'>
          <h2 className='wrap-anywhere'>{each.name}</h2>
          <SetList sets={each.sets} />
        </section>
      ))}
      {isMine && (
        <div className='flex flex-wrap justify-between items-center gap-3 mt-2'>
          <button className='button button-action' disabled={setShared.isPending} onClick={() => setShared.mutate({ id: workoutId, isShared: !isShared })}>
            {isShared ? 'Make private' : 'Share with everyone'}
          </button>
          <ConfirmButton
            label='Delete workout'
            title='Delete this workout?'
            action='Delete'
            disabled={deleteWorkout.isPending}
            onConfirm={() => deleteWorkout.mutate(workoutId, { onSuccess: () => navigate('/workouts', { replace: true }) })}
          >
            {title} and its sets will be gone for good{isShared && ', along with its likes'}.
          </ConfirmButton>
        </div>
      )}
    </Screen>
  )
}
