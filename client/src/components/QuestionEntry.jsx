import { Link } from 'react-router'
import { count, topicOf } from './questionText'
import { authorOf } from '../samples'

export default function QuestionEntry({ question }) {
  return (
    <Link to={`/community/${question._id}`} className='block py-3 hover:bg-ink-pale/50'>
      <span className='block text-lg font-semibold wrap-anywhere'>{question.question}</span>
      <span className='flex flex-wrap justify-between gap-x-4 text-pencil-dim'>
        <span><span className='capitalize'>{topicOf(question)}</span>, asked by {authorOf(question)}</span>
        <span>{count(question.comments.length, 'answer')}, {count(question.likes.length, 'like')}</span>
      </span>
    </Link>
  )
}
