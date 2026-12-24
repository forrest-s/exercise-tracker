import { Tally } from './Picture'

// more strokes than this are hard to read
const MOST_STROKES = 15

// the sets of a saved exercise, as written down
export default function SetList({ sets }) {
  return (
    <ul className='flex flex-wrap gap-x-6 gap-y-1'>
      {sets.map(({ _id, reps, weight }) => (
        <li key={_id} className='written text-xl flex items-center gap-2 min-h-9'>
          {weight > 0 && `${weight} lb × ${reps}`}
          {!weight && reps > MOST_STROKES && `${reps} reps`}
          {!weight && reps <= MOST_STROKES && (
            <><Tally reps={reps} small className='h-6 w-auto' /><span aria-hidden='true'>{reps}</span></>
          )}
        </li>
      ))}
    </ul>
  )
}
