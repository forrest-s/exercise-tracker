import { useState } from 'react'
import { Link } from 'react-router'
import RadioGroup from '../RadioGroup'
import { QueryStatus } from '../QueryStatus'
import { useWorkouts } from '../../queries'

const views = {
  'most-exercises': workouts => workouts.toSorted((a, b) => b.exercises.length - a.exercises.length),
  'least-exercises': workouts => workouts.toSorted((a, b) => a.exercises.length - b.exercises.length),
  shared: workouts => workouts.filter(each => each.shared.isShared),
  private: workouts => workouts.filter(each => !each.shared.isShared)
}
const options = [
  ['most-exercises', 'most exercises'],
  ['least-exercises', 'least exercises'],
  ['shared', 'shared'],
  ['private', 'private']
]

function Visibility({ isShared }) {
  return isShared ? <p className='text-green-200'>public</p> : <p className='text-red-300'>private</p>
}

function ViewLink({ id }) {
  return <Link className='btn btn-success btn-xs m-1.5' to={`/profile/workouts/${id}`}>View</Link>
}

export default function Workouts() {
  const query = useWorkouts()
  const [view, setView] = useState('')

  if (!query.data) return <QueryStatus query={query} />

  const workouts = query.data
  const sorted = view ? views[view](workouts) : []

  return (
    <div className='flex flex-col items-center gap-3 w-full'>
      <div className='h-64 flex flex-col gap-1 w-full'>
        <div className='flex w-full items-center text-sm gap-3 p-1 border-b-2'>
          sort by:
          <RadioGroup className='flex flex-wrap gap-3' name='sort' options={options} value={view} onChange={setView} />
        </div>
        <div className='carousel gap-1'>
          {sorted.map(each => (
            <div key={each._id} className='text-sm carousel-item flex-col items-center justify-between border border-sky-400 text-sky-200 rounded-xl p-1 w-48'>
              <p className='text-white'>{each.date}</p>
              <p className='text-lg'>{each.title}</p>
              <p>{each.exercises.length} exercises</p>
              <Visibility isShared={each.shared.isShared} />
              <ViewLink id={each._id} />
            </div>
          ))}
        </div>
      </div>
      <div className='w-3/4 text-center'>
        <h3>All Workouts</h3>
        <div className='h-60 carousel carousel-vertical w-full gap-1 items-center'>
          {!workouts.length && <p>No workouts added yet. Click on New to add workouts.</p>}
          {workouts.map(each => (
            <div key={each._id} className='text-sm carousel-item items-center justify-between gap-2 border border-sky-400 text-sky-200 rounded-xl p-1 px-3 w-10/12'>
              <p className='text-white whitespace-nowrap'>{each.date}</p>
              <div className='text-left grow'>
                <p className='text-lg'>{each.title}</p>
                <p>{each.exercises.length} exercises</p>
              </div>
              <Visibility isShared={each.shared.isShared} />
              <ViewLink id={each._id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
