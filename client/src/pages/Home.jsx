import { Link } from 'react-router'
import Picture from '../components/Picture'
import RepeatButton from '../components/RepeatButton'
import Screen from '../components/Screen'
import WorkoutEntry from '../components/WorkoutEntry'
import { QueryStatus } from '../components/QueryStatus'
import { useUser } from '../context/UserContext'
import { toDay, weekday, weekStart, shortDay } from '../dates'
import { logPlace, readDraft } from '../draft'
import { compareSets, describeSet, improvement, newestFirst, topSet } from '../lifts'
import { useWorkouts } from '../queries'
import { units } from '../units'

const SHOWN = 5

// the workout to show at the top: the best this week, or else the latest one
function pickHighlight(thisWeek, past) {
  const rated = (thisWeek.length ? thisWeek : past.slice(0, 1))
    .map(workout => ({ workout, top: topSet(workout) }))
    .filter(each => each.top)
  return rated.toSorted((a, b) => compareSets(a.top, b.top))[0]
}

function caption({ workout, top }, workouts, isThisWeek) {
  const better = improvement(workout, workouts)
  if (better) return `A new best, ${better} than before.`
  if (!isThisWeek) return `From your last workout, ${shortDay(workout.date)}.`
  if (top.weight) return 'Your heaviest lift this week.'
  return top.kind === 'cardio' ? 'Your longest cardio this week.' : 'Your best set this week.'
}

export default function Home() {
  const { user, logout } = useUser()
  const query = useWorkouts()
  const today = toDay(new Date())
  const isLogging = readDraft(logPlace(user._id))?.exercises.length > 0

  const past = newestFirst(query.data ?? []).filter(each => each.date <= today)
  const thisWeek = past.filter(each => each.date >= weekStart(today))
  const latest = past.find(each => each.exercises.length)
  const highlight = pickHighlight(thisWeek, past)

  return (
    <Screen
      top={
        <>
          <div className='flex items-center gap-4 text-pencil-dim'>
            <span className='mr-auto wrap-anywhere'>{user.username}</span>
            <Link to='/settings' className='button-plain shrink-0 md:hidden'>Settings</Link>
            <button className='button-plain shrink-0 md:hidden' onClick={logout}>Log out</button>
          </div>
          {highlight ? (
            <>
              <div className='flex justify-between items-end gap-4'>
                <h1 className='wrap-anywhere'>{describeSet(highlight.top)}</h1>
                <p className='text-right text-pencil-dim shrink-0'>
                  {highlight.top.weight > 0 && <>{highlight.top.reps} {highlight.top.reps === 1 ? 'rep' : 'reps'}<br /></>}
                  {thisWeek.length > 0 && weekday(highlight.workout.date)}
                </p>
              </div>
              <Picture {...highlight.top} />
              <p className='text-pencil-dim'>{caption(highlight, past, thisWeek.length > 0)}</p>
            </>
          ) : (
            <>
              <h1>{past.length ? 'Ready when you are' : 'Your first page is blank'}</h1>
              <Picture kind='barbell' weight={units.bar} />
            </>
          )}
          <div className='flex flex-col md:flex-row md:items-center gap-x-6 gap-y-1'>
            <Link to='/log' className='button button-brass'>{isLogging ? 'Continue your workout' : 'Start a workout'}</Link>
            {!isLogging && latest && (
              <RepeatButton workout={latest} userId={user._id} label={`Repeat ${latest.title}`} className='button-plain text-action justify-center wrap-anywhere' />
            )}
          </div>
        </>
      }
    >
      <div className='flex justify-between items-baseline gap-4'>
        <h2>Latest workouts</h2>
        {query.data && <span className='text-pencil-dim'>{thisWeek.length} this week</span>}
      </div>
      {!query.data && <QueryStatus query={query} />}
      {query.data && !past.length && <p>Workouts you finish are written down here.</p>}
      {past.length > 0 && (
        <>
          <ul className='border-t-2 border-pencil'>
            {past.slice(0, SHOWN).map(each => <WorkoutEntry key={each._id} workout={each} />)}
          </ul>
          <Link to='/workouts' className='button-plain text-action self-start'>See all workouts</Link>
        </>
      )}
    </Screen>
  )
}
