import { HandThumbUpIcon as Outline } from '@heroicons/react/24/outline'
import { HandThumbUpIcon as Solid } from '@heroicons/react/24/solid'

// shows the number of likes, and whether the user is one of them
export default function LikeButton({ label, likes, userId, disabled, onClick }) {
  const isLiked = likes.includes(userId)
  const Icon = isLiked ? Solid : Outline

  return (
    <button className='button-plain text-action px-2 shrink-0' aria-label={`${label}, ${likes.length} so far`} aria-pressed={isLiked} disabled={disabled} onClick={onClick}>
      <Icon className='size-5' aria-hidden='true' />
      {likes.length}
    </button>
  )
}
