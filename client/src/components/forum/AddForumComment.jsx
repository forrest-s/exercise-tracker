import { useState } from 'react'
import { ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/solid'
import { ErrorMessage } from '../QueryStatus'
import { useAddComment } from '../../queries'

export default function AddForumComment({ questionId }) {
  const addComment = useAddComment()
  const [comment, setComment] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    addComment.mutate({ questionId, comment }, { onSuccess: () => setComment('') })
  }

  return (
    <>
      <form onSubmit={handleSubmit} className='flex w-10/12 justify-around items-center border border-black rounded-2xl m-2 p-2 bg-neutral'>
        <label htmlFor='comment'>add a comment:</label>
        <input id='comment' className='input w-1/2' value={comment} onChange={event => setComment(event.target.value)} maxLength={2000} required />
        <button className='btn btn-sm btn-outline' disabled={addComment.isPending}>
          <ChatBubbleBottomCenterTextIcon className='h-4 w-4' />
          comment
        </button>
      </form>
      <ErrorMessage error={addComment.error} />
    </>
  )
}
