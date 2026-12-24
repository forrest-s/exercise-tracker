import { Link } from 'react-router'
import Picture from './Picture'
import { dayLines } from '../dates'
import { describeSet, topSet } from '../lifts'

// one line of the logbook
export default function WorkoutEntry({ workout }) {
  const top = topSet(workout)
  const [first, second] = dayLines(workout.date)

  return (
    <li className='ruled'>
      <Link to={`/workouts/${workout._id}`} className='grid grid-cols-[3.25rem_1fr_auto] gap-3 items-center min-h-17 py-2 hover:bg-ink-pale/50'>
        <span className='text-sm text-pencil-dim'>{first}<br />{second}</span>
        <span className='min-w-0'>
          <span className='block written text-xl leading-tight wrap-anywhere'>{workout.title}</span>
          <span className='block wrap-anywhere'>{top ? describeSet(top) : 'No sets written down'}</span>
        </span>
        {top && <Picture {...top} small />}
      </Link>
    </li>
  )
}
