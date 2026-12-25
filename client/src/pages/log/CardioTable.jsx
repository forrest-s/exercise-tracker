import { cardioText, clock, pace } from '../../lifts'
import { units } from '../../units'

const grid = 'w-full grid grid-cols-[4.5rem_1fr_1fr_4rem] gap-2'

// distances and times. rows with onEdit can be tapped to change them
export default function CardioTable({ first, rows }) {
  return (
    <div>
      <div className={`${grid} pb-1.5 text-sm text-pencil-dim border-b-2 border-pencil`} aria-hidden='true'>
        <span>{first}</span>
        <span className='first-letter:uppercase'>{units.distanceName}</span>
        <span>Time</span>
        <span className='first-letter:uppercase'>{units.pace}</span>
      </div>
      <ol>
        {rows.map((row, index) => {
          const look = `${grid} items-center min-h-11 text-left`
          const cells = (
            <>
              <span className='font-semibold'>{row.label}</span>
              <span className='written text-xl'>{row.distance || ''}</span>
              <span className='written text-xl'>{row.seconds > 0 && clock(row.seconds)}</span>
              <span className='text-pencil-dim'>{pace(row)}</span>
            </>
          )
          return (
            <li key={index} className={`ruled ${row.isEditing ? 'bg-ink-pale' : ''}`}>
              {row.onEdit
                ? <button className={look} aria-label={`Change set ${row.label}, ${cardioText(row)}`} onClick={row.onEdit}>{cells}</button>
                : <div className={look}>{cells}</div>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
