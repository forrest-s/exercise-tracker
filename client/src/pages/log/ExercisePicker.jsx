import { useState } from 'react'
import { Link } from 'react-router'
import Screen from '../../components/Screen'
import { QueryStatus } from '../../components/QueryStatus'
import { searchByName } from '../../catalog'
import { draftExercise } from '../../draft'
import { isSameExercise, kindOf, kinds, shortSet } from '../../lifts'
import { useCatalog } from '../../queries'

const MOST = 60
const categories = ['abs', 'arms', 'back', 'calves', 'chest', 'legs', 'shoulders', 'cardio']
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

// pick an exercise done before, or a new one from the catalog
export default function ExercisePicker({ history, historyQuery, onPick, onBack, backLabel = 'Back to your workout', hasTemplates }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const catalog = useCatalog()

  const isSearching = search.trim() !== ''
  // a search without a category covers everything, so then no button is selected
  const selected = !category && isSearching ? null : category
  const done = category ? [] : searchByName([...history.values()], search)
  // everything is only listed for a category or a search, without repeating the ones done before
  const showsCatalog = Boolean(category) || isSearching
  const choices = (catalog.data ?? []).filter(each =>
    category ? each.category.title === category : !done.some(other => isSameExercise(each, other)))
  const found = showsCatalog ? searchByName(choices, search) : []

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
            {['', ...categories].map(each => (
              <button
                key={each}
                className={`min-h-11 px-4 rounded-lg first-letter:uppercase ${each === selected ? 'bg-pencil text-desk font-semibold' : 'bg-tab'}`}
                aria-pressed={each === selected}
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
      {!showsCatalog && historyQuery.data && !done.length && (
        <p>Search by name, or choose a muscle group or cardio, to find your first exercise.</p>
      )}
      {done.length > 0 && (
        <ul aria-label='Done before'>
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

      {showsCatalog && catalog.isPending && <QueryStatus query={catalog} />}
      {showsCatalog && catalog.error && !catalog.data && (
        <div role='alert' className='flex flex-col items-start gap-2'>
          <p>The exercise list didn’t load.</p>
          <button className='button button-action' onClick={() => catalog.refetch()}>Try again</button>
        </div>
      )}
      {showsCatalog && catalog.data?.length === 0 && <p>The exercise list is empty.</p>}
      {showsCatalog && catalog.data?.length > 0 && !found.length && !done.length && <p>No {category} exercises match that.</p>}
      {found.length > 0 && (
        <>
          {done.length > 0 && <h2 className='mt-4 pb-2 border-b-2 border-pencil'>Not done before</h2>}
          <ul aria-label='All exercises'>
            {found.slice(0, MOST).map(each => (
              <Choice
                key={each.id ?? each.name}
                name={each.name}
                detail={category || each.equipment === 'cardio' ? kindNames[each.equipment] : `${kindNames[each.equipment]}, ${each.category.title}`}
                onPick={() => onPick(each)}
              />
            ))}
          </ul>
          {found.length > MOST && <p className='text-pencil-dim'>Showing {MOST} of {found.length}. Search by name to narrow it down.</p>}
        </>
      )}
    </Screen>
  )
}
