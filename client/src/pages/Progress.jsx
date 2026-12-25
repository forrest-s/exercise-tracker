import { Link } from 'react-router'
import Picture from '../components/Picture'
import Screen from '../components/Screen'
import { QueryStatus } from '../components/QueryStatus'
import { shortDay } from '../dates'
import { progressLink } from './progressLink'
import { allProgress } from '../progress'
import { usePastWorkouts } from '../queries'

// every exercise with its record
export default function Progress() {
  const query = usePastWorkouts()
  const exercises = allProgress(query.data ?? [])

  return (
    <Screen
      top={
        <>
          <h1>Progress</h1>
          <p className='text-pencil-dim'>Your best for every exercise. Pick one to see how it has changed.</p>
        </>
      }
    >
      {!query.data && <QueryStatus query={query} />}
      {query.data && !exercises.length && (
        <>
          <p>Your records show up here once you have saved a workout.</p>
          <Link to='/log' className='button button-action self-start'>Start a workout</Link>
        </>
      )}
      <ul>
        {exercises.map(({ name, records: [record], top }) => (
          <li key={name} className='ruled'>
            <Link to={progressLink(name)} className='flex items-center gap-4 min-h-17 py-2 hover:bg-ink-pale/50'>
              <span className='flex-1 min-w-0'>
                <span className='block font-semibold wrap-anywhere'>{name}</span>
                <span className='written text-lg'>{record.text}</span>{' '}
                <span className='text-sm text-pencil-dim whitespace-nowrap'>{shortDay(record.session.date)}</span>
              </span>
              <Picture {...top} small />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
