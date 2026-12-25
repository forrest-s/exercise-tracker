import { useState } from 'react'
import { Link, useParams } from 'react-router'
import LikeButton from '../components/LikeButton'
import Screen from '../components/Screen'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { count, topicOf } from '../components/questionText'
import { useUser } from '../context/UserContext'
import { authorOf } from '../samples'
import { useAddComment, useLikeComment, useLikeQuestion, useQuestion, useQuestionComments } from '../queries'

function AnswerForm({ questionId }) {
  const addComment = useAddComment()
  const [comment, setComment] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    addComment.mutate({ questionId, comment }, { onSuccess: () => setComment('') })
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
      <label className='font-semibold'>
        Your answer
        <textarea className='field mt-1 py-2 font-normal min-h-20' value={comment} onChange={event => setComment(event.target.value)} maxLength={2000} required />
      </label>
      <ErrorMessage error={addComment.error} />
      <button className='button button-action self-start' disabled={addComment.isPending}>Post answer</button>
    </form>
  )
}

export default function Question() {
  const { questionId } = useParams()
  const { user } = useUser()
  const query = useQuestion(questionId)
  const comments = useQuestionComments(questionId)
  const likeQuestion = useLikeQuestion()
  const likeComment = useLikeComment()

  const back = <Link to='/community' className='button-plain text-action self-start'>All questions</Link>
  if (!query.data) return <Screen top={<>{back}<h1>Question</h1></>}><QueryStatus query={query} /></Screen>

  const question = query.data

  return (
    <Screen
      top={
        <>
          {back}
          <h1 className='wrap-anywhere leading-tight!'>{question.question}</h1>
          <p className='text-pencil-dim'><span className='capitalize'>{topicOf(question)}</span>, asked by {authorOf(question)}</p>
        </>
      }
    >
      <ErrorMessage error={likeQuestion.error || likeComment.error} />
      <div className='flex justify-between items-center border-b-2 border-pencil pb-1'>
        <h2>{comments.data ? count(comments.data.length, 'answer') : 'Answers'}</h2>
        <LikeButton label='Like question' likes={question.likes} userId={user._id} disabled={likeQuestion.isPending} onClick={() => likeQuestion.mutate(questionId)} />
      </div>
      {!comments.data && <QueryStatus query={comments} />}
      <ul className='-mt-4'>
        {comments.data?.map(each => (
          <li key={each._id} className='ruled py-3 flex justify-between items-start gap-3'>
            <div className='min-w-0'>
              <p className='text-lg wrap-anywhere whitespace-pre-line'>{each.comment}</p>
              <p className='text-pencil-dim'>{authorOf(each)}</p>
            </div>
            <LikeButton
              label={`Agree with ${each.username}`}
              likes={each.agree}
              userId={user._id}
              disabled={likeComment.isPending}
              onClick={() => likeComment.mutate({ questionId, id: each._id })}
            />
          </li>
        ))}
      </ul>
      <AnswerForm questionId={questionId} />
    </Screen>
  )
}
