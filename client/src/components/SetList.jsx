import { Tally } from './Picture'
import { cardioText, isCardioSet } from '../lifts'
import { units } from '../units'

// more strokes than this are hard to read
const MOST_STROKES = 15

// the sets of a saved exercise, as written down
export default function SetList({ sets }) {
  return (
    <ul className='flex flex-wrap gap-x-6 gap-y-1'>
      {sets.map(set => (
        <li key={set._id} className='written text-xl flex items-center gap-2 min-h-9'><SetText set={set} /></li>
      ))}
    </ul>
  )
}

function SetText({ set }) {
  const { reps, weight } = set
  if (isCardioSet(set)) return cardioText(set)
  if (weight > 0) return `${weight} ${units.weight} × ${reps}`
  if (reps > MOST_STROKES) return `${reps} reps`
  return <><Tally reps={reps} small className='h-6 w-auto' /><span aria-hidden='true'>{reps}</span></>
}
