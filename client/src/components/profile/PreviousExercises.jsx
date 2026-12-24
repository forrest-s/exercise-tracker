import { useState } from 'react'
import { QueryStatus } from '../QueryStatus'
import { useExercises } from '../../queries'

// lets the user pick exercises they have added before
export default function PreviousExercises({ onAdd }) {
  const query = useExercises()
  const [isOpen, setIsOpen] = useState(false)
  const [checkedIds, setCheckedIds] = useState([])

  function handleCheck(event) {
    const { value, checked } = event.target
    setCheckedIds(prev => checked ? [...prev, value] : prev.filter(id => id !== value))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onAdd(checkedIds.map(id => query.data.find(each => each._id === id)))
    setCheckedIds([])
  }

  return (
    <div className='w-10/12 flex flex-col items-center gap-2'>
      <button className='btn btn-outline border-current text-sky-400' aria-expanded={isOpen} onClick={() => setIsOpen(prev => !prev)}>
        Add a previous exercise
      </button>
      {isOpen && !query.data && <QueryStatus query={query} />}
      {isOpen && query.data && (
        <form className='w-full flex flex-col items-center gap-2' onSubmit={handleSubmit}>
          <ul className='w-full max-h-48 overflow-y-auto'>
            {query.data.map(each => (
              <li key={each._id}>
                <label className='flex items-center justify-between gap-2 p-2 cursor-pointer'>
                  <span>
                    {each.name}
                    <span className='block text-xs text-gray-300'>
                      {each.sets.map(set => set.weight > 0 ? `${set.reps} x ${set.weight} lbs` : `${set.reps} reps`).join(', ')}
                    </span>
                  </span>
                  <input className='checkbox' type='checkbox' value={each._id} checked={checkedIds.includes(each._id)} onChange={handleCheck} />
                </label>
              </li>
            ))}
          </ul>
          <button className='btn btn-xs' disabled={!checkedIds.length}>Add exercises</button>
        </form>
      )}
    </div>
  )
}
