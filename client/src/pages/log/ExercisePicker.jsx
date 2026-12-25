import { useState } from 'react'
import { Link } from 'react-router'
import Screen from '../../components/Screen'
import { QueryStatus } from '../../components/QueryStatus'
import { draftExercise } from '../../draft'
import { kindOf, kinds, shortSet } from '../../lifts'
import { categoryIds, useCatalog } from '../../queries'

const MOST = 60
const kindNames = Object.fromEntries(kinds)

function Choice({ name, detail, onPick }) {
  return (
    <li className='ruled'>
      <button className='w-full min-h-14 py-2 text-left hover:bg-ink-pale/50' onClick={onPick}>
        <span className='block font-semibold wrap-anywhere'>{name}</span>
        <span className='block text-sm text-pencil-dim'>{detail}</span>
      </button>
    </li>
  )
}

// pick an exercise done before, or a new one from the wger catalog
export default function ExercisePicker({ history, historyQuery, onPick, onBack, backLabel = 'Back to your workout', hasTemplates }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const catalog = useCatalog(category)

  const words = search.toLowerCase().split(/\s+/)
  const matches = ({ name }) => words.every(word => name.toLowerCase().includes(word))
  const done = [...history.values()].filter(matches)
  const found = (catalog.data ?? []).filter(matches)

  return (
    <Screen
      top={
        <>
          {onBack && <button className='button-plain text-action self-start' onClick={onBack}>{backLabel}</button>}
          <div className='flex flex-wrap justify-between items-center gap-x-4'>
            <h1>Pick an exercise</h1>
            {hasTemplates && <Link to='/templates' className='button-plain text-action'>Use a template</Link>}
          </div>
          <label>
            <span className='sr-only'>Search exercises</span>
            <input className='field border-transparent' type='search' placeholder='Search by name' value={search} onChange={event => setSearch(event.target.value)} />
          </label>
          <div role='group' aria-label='Kind of exercise' className='flex flex-wrap gap-2'>
            {['', ...Object.keys(categoryIds)].map(each => (
              <button
                key={each}
                className={`min-h-11 px-4 rounded-lg first-letter:uppercase ${each === category ? 'bg-pencil text-desk font-semibold' : 'bg-tab'}`}
                aria-pressed={each === category}
                onClick={() => setCategory(each)}
              >
                {each || 'Done before'}
              </button>
            ))}
          </div>
        </>
      }
    >
      {!category && !historyQuery.data && <QueryStatus query={historyQuery} />}
      {!category && historyQuery.data && !done.length && (
        <p>{history.size ? 'Nothing you have done matches that. Choose a muscle group or cardio to search all exercises.' : 'Choose a muscle group or cardio to find your first exercise.'}</p>
      )}
      {!category && done.length > 0 && (
        <ul>
          {done.map(each => (
            <Choice
              key={each._id}
              name={each.name}
              detail={each.sets.length ? `Last time: ${each.sets.map(shortSet).join(', ')}` : kindNames[kindOf(each)]}
              onPick={() => onPick(draftExercise(each))}
            />
          ))}
        </ul>
      )}

      {category && catalog.isPending && <QueryStatus query={catalog} />}
      {category && catalog.error && (
        <div role='alert' className='flex flex-col items-start gap-2'>
          <p>The exercise list didn’t load.</p>
          <button className='button button-action' onClick={() => catalog.refetch()}>Try again</button>
        </div>
      )}
      {category && catalog.data && !found.length && <p>No {category} exercises match that.</p>}
      {category && found.length > 0 && (
        <>
          <ul>
            {found.slice(0, MOST).map(each => (
              <Choice
                key={each.id}
                name={each.name}
                detail={kindNames[each.equipment]}
                onPick={() => onPick({ ...each, category: { title: category, id: categoryIds[category] } })}
              />
            ))}
          </ul>
          {found.length > MOST && <p className='text-pencil-dim'>Showing {MOST} of {found.length}. Search by name to narrow it down.</p>}
        </>
      )}
    </Screen>
  )
}
