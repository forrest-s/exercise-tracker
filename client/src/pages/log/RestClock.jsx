import { useEffect, useState } from 'react'
import { prepareSound, restTimes } from './rest'
import { clock } from '../../lifts'

const LONGEST = 60 * 60

// counts down to the end of the rest, or up from the last set when there is no timer
function Time({ since, restTime }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])

  const rested = Math.max(0, Math.floor((now - since) / 1000))
  if (rested > LONGEST) return null
  if (!restTime) return <span>Rest {clock(rested)}</span>
  if (rested < restTime) return <span className='text-pencil font-semibold'>Rest {clock(restTime - rested)}</span>
  return <span className='rounded-md bg-action text-on-action font-semibold px-2 py-1'>Go, {clock(rested - restTime)} over</span>
}

export default function RestClock({ since, restTime, onChange }) {
  return (
    <div className='flex items-center gap-3 text-pencil-dim tabular-nums'>
      {since && <Time key={since} since={since} restTime={restTime} />}
      <select className='min-h-11 bg-paper' aria-label='Rest timer' value={restTime} onChange={event => { prepareSound(); onChange(Number(event.target.value)) }}>
        {restTimes.map(each => <option key={each} value={each}>{each ? `${clock(each)} timer` : 'No timer'}</option>)}
      </select>
    </div>
  )
}
