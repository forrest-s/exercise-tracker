import { Link } from 'react-router'
import RepeatButton from '../components/RepeatButton'
import Screen from '../components/Screen'
import { QueryStatus } from '../components/QueryStatus'
import { useUser } from '../context/UserContext'
import { useTemplates } from '../queries'

export default function Templates() {
  const { user } = useUser()
  const query = useTemplates()

  return (
    <Screen
      top={
        <>
          <h1>Templates</h1>
          <p className='text-pencil-dim'>Workouts you do often. Each set starts with what you did last time.</p>
          <Link to='/templates/new' className='button button-brass md:self-start'>New template</Link>
        </>
      }
    >
      {!query.data && <QueryStatus query={query} />}
      {query.data?.length === 0 && <p>You have no templates yet. Make one here, or open a workout and choose Save as template.</p>}
      <ul>
        {query.data?.map(({ _id, name, exercises }) => (
          <li key={_id} className='ruled py-3 flex items-center gap-4'>
            <div className='flex-1 min-w-0'>
              <h2 className='wrap-anywhere'>{name}</h2>
              <p className='text-pencil-dim wrap-anywhere'>{exercises.map(each => each.name).join(', ')}</p>
              <Link to={`/templates/${_id}`} className='button-plain text-action' aria-label={`Edit ${name}`}>Edit</Link>
            </div>
            <RepeatButton workout={{ title: name, exercises }} userId={user._id} label='Start' className='button button-action shrink-0' />
          </li>
        ))}
      </ul>
    </Screen>
  )
}
