import { useNavigate } from 'react-router'
import ConfirmButton from './ConfirmButton'
import { logPlace, readDraft, repeatDraft, writeDraft } from '../draft'

// starts a new workout with the exercises of an earlier one
export default function RepeatButton({ workout, userId, label, className }) {
  const navigate = useNavigate()
  const place = logPlace(userId)
  const isLogging = readDraft(place)?.exercises.length > 0

  function repeat() {
    writeDraft(place, repeatDraft(workout))
    navigate('/log')
  }

  if (!isLogging) return <button className={className} onClick={repeat}>{label}</button>
  return (
    <ConfirmButton label={label} title='Replace your unfinished workout?' action='Replace' className={className} onConfirm={repeat}>
      You have a workout that isn’t saved yet. Its sets will be gone for good.
    </ConfirmButton>
  )
}
