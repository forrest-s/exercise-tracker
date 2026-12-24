import { useNavigate } from 'react-router'
import Logbook from './log/Logbook'
import { useUser } from '../context/UserContext'
import { logPlace, newDraft, useDraft } from '../draft'
import { useAddWorkout } from '../queries'

export default function Log() {
  const { user } = useUser()
  const navigate = useNavigate()
  const [draft, update, clear] = useDraft(logPlace(user._id), newDraft)
  const addWorkout = useAddWorkout()

  return (
    <Logbook
      draft={draft}
      update={update}
      saving={addWorkout}
      onSave={workout => addWorkout.mutate(workout, {
        onSuccess: ({ _id }) => { clear(); navigate(`/workouts/${_id}`, { replace: true }) }
      })}
      onDiscard={clear}
    />
  )
}
