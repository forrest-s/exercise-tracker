import { Navigate, useNavigate, useParams } from 'react-router'
import Logbook from './log/Logbook'
import Screen from '../components/Screen'
import { QueryStatus } from '../components/QueryStatus'
import { useUser } from '../context/UserContext'
import { editDraft, editPlace, useDraft } from '../draft'
import { useUpdateWorkout, useWorkout } from '../queries'

function Editor({ workout }) {
  const navigate = useNavigate()
  const [draft, update, clear] = useDraft(editPlace(workout._id), () => editDraft(workout))
  const updateWorkout = useUpdateWorkout()

  function leave() {
    clear()
    navigate(`/workouts/${workout._id}`, { replace: true })
  }

  return (
    <Logbook
      savedId={workout._id}
      draft={draft}
      update={update}
      saving={updateWorkout}
      onSave={changes => updateWorkout.mutate({ id: workout._id, ...changes }, { onSuccess: leave })}
      onDiscard={leave}
    />
  )
}

export default function EditWorkout() {
  const { workoutId } = useParams()
  const { user } = useUser()
  const query = useWorkout(workoutId)

  if (!query.data) return <Screen top={<h1>Edit workout</h1>}><QueryStatus query={query} /></Screen>
  if (query.data.user !== user._id) return <Navigate to={`/workouts/${workoutId}`} replace />
  return <Editor key={workoutId} workout={query.data} />
}
