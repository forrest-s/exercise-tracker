import { Link, useNavigate, useParams } from 'react-router'
import ConfirmButton from '../components/ConfirmButton'
import Picture from '../components/Picture'
import RepeatButton from '../components/RepeatButton'
import Screen from '../components/Screen'
import SetList from '../components/SetList'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { progressLink } from './progressLink'
import { useUser } from '../context/UserContext'
import { longDay } from '../dates'
import { draftExercise, editPlace, readDraft } from '../draft'
import { describeSet, topSet } from '../lifts'
import { authorOf } from '../samples'
import { useDeleteWorkout, useSetShared, useWorkout } from '../queries'

export default function Workout() {
  const { workoutId } = useParams()
  const navigate = useNavigate()
  const { user } = useUser()
  const query = useWorkout(workoutId)
  const setShared = useSetShared()
  const deleteWorkout = useDeleteWorkout()

  if (!query.data) return <Screen top={<h1>Workout</h1>}><QueryStatus query={query} /></Screen>

  const { title, date, duration, warmUp, exercises, shared: { isShared } } = query.data
  const isMine = query.data.user === user._id
  const top = topSet(query.data)
  const template = {
    name: title,
    exercises: exercises.map(draftExercise).map(({ name, id, category, equipment }) => ({ name, id, category, equipment }))
  }
  const templateLink = exercises.length > 0 &&
    <Link to='/templates/new' state={{ template }} className='button-plain text-action'>Save as template</Link>

  return (
    <Screen
      top={
        <>
          <div>
            <h1 className='wrap-anywhere'>{title}</h1>
            <p className='mt-2 text-pencil-dim'>
              {longDay(date)}, {duration} min{warmUp && ', warmed up'}
              {!isMine && <><br />By {authorOf(query.data)}</>}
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
          <div className='flex justify-between items-center gap-4'>
            <h2 className='wrap-anywhere'>{each.name}</h2>
            {isMine && each.name && each.sets.length > 0 && (
              <Link to={progressLink(each.name)} className='button-plain text-action shrink-0' aria-label={`Progress of ${each.name}`}>Progress</Link>
            )}
          </div>
          <SetList sets={each.sets} />
        </section>
      ))}
      {!isMine && templateLink}
      {isMine && (
        <div className='flex flex-wrap items-center gap-x-6 gap-y-3 mt-2'>
          {exercises.length > 0 && <RepeatButton workout={query.data} userId={user._id} label='Repeat workout' className='button button-action' />}
          <Link to='edit' className='button-plain text-action'>{readDraft(editPlace(workoutId)) ? 'Continue editing' : 'Edit'}</Link>
          {templateLink}
          <button className='button-plain text-action' disabled={setShared.isPending} onClick={() => setShared.mutate({ id: workoutId, isShared: !isShared })}>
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
