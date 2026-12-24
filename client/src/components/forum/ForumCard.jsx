import { useParams } from 'react-router'
import { HandThumbUpIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { SparklesIcon } from '@heroicons/react/24/solid'
import AddForumComment from './AddForumComment'
import Tags from './Tags'
import { ErrorMessage, QueryStatus } from '../QueryStatus'
import { useLikeComment, useLikeQuestion, useQuestion, useQuestionComments } from '../../queries'

export default function ForumCard() {
  const { forumId } = useParams()
  const query = useQuestion(forumId)
  const comments = useQuestionComments(forumId)
  const likeQuestion = useLikeQuestion()
  const likeComment = useLikeComment()

  if (!query.data) return <QueryStatus query={query} />

  const { category, subcategory, likes, question, username } = query.data

  return (
    <>
      <ErrorMessage error={likeQuestion.error || likeComment.error} />
      <div className='rounded-4xl flex flex-col border-2 w-11/12 p-6 border-stone-400 m-2'>
        <div className='flex justify-between items-center'>
          <Tags category={category} subcategory={subcategory} />
          <span className='badge badge-info badge-lg'><UserCircleIcon className='h-6 w-6' />{username}</span>
        </div>
        <h2 className='text-center tracking-wider'>{question}</h2>
        <button
          className='self-end btn btn-sm border-0 text-green-950 bg-linear-to-r from-green-400 via-green-500 to-green-600'
          aria-label='Like question'
          disabled={likeQuestion.isPending}
          onClick={() => likeQuestion.mutate(forumId)}
        >
          <HandThumbUpIcon className='h-6 w-6' />
          {likes.length}
        </button>
      </div>
      <AddForumComment questionId={forumId} />
      <div className='w-full flex flex-col items-center'>
        {!comments.data && <QueryStatus query={comments} />}
        {comments.data?.map(each => (
          <div key={each._id} className='flex justify-between items-center m-1.5 p-4 gap-2 w-8/12 border rounded-3xl border-stone-400'>
            <span className='basis-2/12 flex gap-1'><SparklesIcon className='h-5 w-5 text-yellow-300' />{each.agree.length}</span>
            <div className='basis-6/12 flex flex-col'>
              <p>{each.comment}</p>
              <span className='self-end mt-1.5 badge badge-info'><UserCircleIcon className='h-4 w-4' />{each.username}</span>
            </div>
            <button
              className='basis-2/12 btn btn-sm border-0 text-teal-950 bg-linear-to-r from-teal-400 via-teal-500 to-teal-600'
              disabled={likeComment.isPending}
              onClick={() => likeComment.mutate({ questionId: forumId, id: each._id })}
            >
              <SparklesIcon className='h-5 w-5' />
              agree
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
