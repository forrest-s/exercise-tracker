import { useState } from 'react'
import { Link } from 'react-router'
import Screen from '../components/Screen'
import WorkoutEntry from '../components/WorkoutEntry'
import { FilterTabs } from '../components/Tabs'
import { QueryStatus } from '../components/QueryStatus'
import { periodOf, toDay } from '../dates'
import { newestFirst } from '../lifts'
import { useWorkouts } from '../queries'

const filters = {
  all: () => true,
  shared: workout => workout.shared.isShared,
  private: workout => !workout.shared.isShared
}
const options = [['all', 'All'], ['shared', 'Shared'], ['private', 'Private']]

export default function Workouts() {
  const query = useWorkouts()
  const [filter, setFilter] = useState('all')

  const today = toDay(new Date())
  const shown = newestFirst(query.data ?? []).filter(filters[filter])
  const periods = Map.groupBy(shown, each => periodOf(each.date, today))

  return (
    <Screen
      top={
        <>
          <div className='flex justify-between items-center gap-4'>
            <h1>Workouts</h1>
            <Link to='/templates' className='button-plain text-action'>Templates</Link>
          </div>
          <FilterTabs label='Show' options={options} value={filter} onChange={setFilter} />
        </>
      }
    >
      {!query.data && <QueryStatus query={query} />}
      {query.data?.length === 0 && (
        <>
          <p>You haven’t written down a workout yet.</p>
          <Link to='/log' className='button button-action self-start'>Start a workout</Link>
        </>
      )}
      {query.data?.length > 0 && !shown.length && <p>You have no {filter} workouts.</p>}
      {[...periods].map(([period, workouts]) => (
        <section key={period}>
          <h2 className='pb-2 border-b-2 border-pencil'>{period}</h2>
          <ul>{workouts.map(each => <WorkoutEntry key={each._id} workout={each} />)}</ul>
        </section>
      ))}
    </Screen>
  )
}
