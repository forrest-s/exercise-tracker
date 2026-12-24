import { Link } from 'react-router'
import { ChatBubbleBottomCenterTextIcon, HandThumbUpIcon, SparklesIcon, UserIcon } from '@heroicons/react/24/solid'
import DeleteButton from './DeleteButton'
import { ErrorMessage, QueryStatus } from '../QueryStatus'
import { useUser } from '../../context/UserContext'
import { useComments, useDeleteComment, useDeleteQuestion, useQuestions } from '../../queries'

const row = 'flex gap-1 items-center'

function Count({ icon: Icon, className, children }) {
  return <span className={`${row} ${className}`}><Icon className='h-4 w-4' />{children}</span>
}

// a question or comment the user liked
function LikedItem({ text, icon, count, countClass, username, questionId }) {
  return (
    <div className='carousel-item flex-col items-center gap-1 border-x rounded-xl p-1 border-emerald-400'>
      <p>{text}</p>
      <div className={`${row} justify-around w-full`}>
        <Count icon={icon} className={countClass}>{count}</Count>
        <Count icon={UserIcon} className='text-sky-500'>{username}</Count>
      </div>
      <Link to={`/forum/${questionId}`} className='btn btn-xs'>view question</Link>
    </div>
  )
}

export default function ForumHome() {
  const { user } = useUser()
  const questions = useQuestions()
  const comments = useComments()
  const deleteQuestion = useDeleteQuestion()
  const deleteComment = useDeleteComment()

  if (!questions.data) return <QueryStatus query={questions} />
  if (!comments.data) return <QueryStatus query={comments} />

  const asked = questions.data.filter(each => each.user === user._id)
  const commented = comments.data.filter(each => each.user === user._id)
  const liked = questions.data.filter(each => each.likes.includes(user._id))
  const agreed = comments.data.filter(each => each.agree.includes(user._id))

  return (
    <div className='w-full flex flex-col items-center gap-2'>
      <h1>Forum Home</h1>
      <ErrorMessage error={deleteQuestion.error || deleteComment.error} />
      <div className='w-full flex'>
        <div className='w-1/2'>
          <h3 className='text-center text-sky-300'>Questions Asked</h3>
          <div className='w-full items-center carousel carousel-vertical rounded-xl border-x border-sky-600 h-64'>
            {asked.map(question => (
              <div key={question._id} className='carousel-item flex-col gap-4 p-2 my-2 items-center justify-center w-full h-24 border-b rounded-3xl border-sky-600'>
                <h3>{question.question}</h3>
                <div className={`${row} w-full justify-evenly`}>
                  <DeleteButton label='Delete question' onDelete={() => deleteQuestion.mutate(question._id)}>
                    <p>Are you sure you want to delete this question?</p>
                    <p>All likes/comments will be deleted as well.</p>
                  </DeleteButton>
                  <Count icon={ChatBubbleBottomCenterTextIcon}>{question.comments.length}</Count>
                  <Count icon={HandThumbUpIcon} className='text-green-500'>{question.likes.length}</Count>
                  <Link to={`/forum/${question._id}`} className='btn btn-xs rounded-full hover:text-green-500'>view</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='w-1/2'>
          <h3 className='text-sky-300 text-center'>Comments on questions</h3>
          <div className='w-full carousel border-y rounded-xl gap-2 h-64 border-sky-600'>
            {commented.map(comment => (
              <div key={comment._id} className='carousel-item w-64 flex-col justify-around items-center p-2 rounded-2xl border-r-2 border-sky-600'>
                <p>{comment.comment}</p>
                <div className={row}>
                  <Count icon={SparklesIcon} className='badge badge-outline bg-yellow-900 text-yellow-200 border-yellow-500'>{comment.agree.length}</Count>
                  <DeleteButton label='Delete comment' onDelete={() => deleteComment.mutate(comment._id)}>
                    <p>Are you sure you want to delete this comment?</p>
                    <p>All agrees will be deleted as well.</p>
                  </DeleteButton>
                </div>
                <Link to={`/forum/${comment.questionId}`} className='btn btn-xs'>view question</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className='flex w-full text-center gap-1 justify-evenly'>
        <div className='w-5/12'>
          <h3 className='underline underline-offset-4 text-emerald-300'>Liked Questions</h3>
          <div className='w-full carousel carousel-vertical h-64 gap-1'>
            {liked.map(each => (
              <LikedItem
                key={each._id}
                text={each.question}
                icon={HandThumbUpIcon}
                count={each.likes.length}
                countClass='text-green-500'
                username={each.username}
                questionId={each._id}
              />
            ))}
          </div>
        </div>
        <div className='w-5/12'>
          <h3 className='underline underline-offset-4 text-emerald-300'>Agreed Comments</h3>
          <div className='w-full carousel carousel-vertical h-64 gap-1'>
            {agreed.map(each => (
              <LikedItem
                key={each._id}
                text={each.comment}
                icon={SparklesIcon}
                count={each.agree.length}
                countClass='text-yellow-400'
                username={each.username}
                questionId={each.questionId}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
