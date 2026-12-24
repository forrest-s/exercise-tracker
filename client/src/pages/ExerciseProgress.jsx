import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import LineChart from '../components/LineChart'
import Picture from '../components/Picture'
import Screen from '../components/Screen'
import { FilterTabs } from '../components/Tabs'
import { QueryStatus } from '../components/QueryStatus'
import { shortDay } from '../dates'
import { bestSession, progressOf, sessionText } from '../progress'
import { usePastWorkouts } from '../queries'

function Chart({ sessions, measures }) {
  const [key, setKey] = useState(measures[0].key)
  const measure = measures.find(each => each.key === key) ?? measures[0]
  const counted = sessions.filter(measure.of)
  const points = counted.map(each => ({ date: each.date, value: measure.of(each) }))
  const best = points[counted.indexOf(bestSession(counted, measure))]

  return (
    <section className='flex flex-col gap-3'>
      {measures.length > 1 && <FilterTabs label='Chart' options={measures.map(each => [each.key, each.label])} value={measure.key} onChange={setKey} onPaper />}
      <LineChart key={measure.key} points={points} best={best} measure={measure} />
      {measure.note && <p className='text-sm text-pencil-dim'>{measure.note}</p>}
      {points.length === 1 && <p className='text-pencil-dim'>Do this exercise again to see a line.</p>}
    </section>
  )
}

export default function ExerciseProgress() {
  const [params] = useSearchParams()
  const query = usePastWorkouts()
  const name = params.get('name') ?? ''
  const progress = query.data && progressOf(query.data, name)

  if (!progress) {
    return (
      <Screen top={<h1 className='wrap-anywhere'>{name || 'Progress'}</h1>}>
        {query.data ? <p>You have no sets written down for this exercise.</p> : <QueryStatus query={query} />}
        <Link to='/progress' className='button-plain text-action self-start'>All exercises</Link>
      </Screen>
    )
  }

  const { sessions, measures, records, top } = progress
  return (
    <Screen
      top={
        <>
          <Link to='/progress' className='button-plain text-action self-start'>All exercises</Link>
          <h1 className='wrap-anywhere'>{progress.name}</h1>
          <Picture {...top} />
          <p className='text-pencil-dim'>Your best: {records[0].text}, {shortDay(records[0].session.date)}</p>
        </>
      }
    >
      <Chart key={name} sessions={sessions} measures={measures} />

      <section className='mt-2'>
        <h2 className='pb-2 border-b-2 border-pencil'>Records</h2>
        <ul>
          {records.map(({ label, text, session }) => (
            <li key={label} className='ruled'>
              <Link to={`/workouts/${session.id}`} className='flex justify-between items-center gap-4 min-h-14 py-2 hover:bg-ink-pale/50'>
                <span>
                  <span className='block text-sm text-pencil-dim'>{label}</span>
                  <span className='written text-xl'>{text}</span>
                </span>
                <span className='text-pencil-dim shrink-0'>{shortDay(session.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className='mt-2'>
        <h2 className='pb-2 border-b-2 border-pencil'>Every time</h2>
        <ul>
          {sessions.toReversed().map(session => (
            <li key={session.id} className='ruled'>
              <Link to={`/workouts/${session.id}`} className='grid grid-cols-[6.5rem_1fr] items-center gap-3 min-h-11 py-2 hover:bg-ink-pale/50'>
                <span className='text-pencil-dim'>{shortDay(session.date)}</span>
                <span className='written text-lg'>{sessionText(session)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Screen>
  )
}
