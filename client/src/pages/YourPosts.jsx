import { Link } from 'react-router'
import ConfirmButton from '../components/ConfirmButton'
import QuestionEntry from '../components/QuestionEntry'
import Screen from '../components/Screen'
import { LinkTabs } from '../components/Tabs'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { count } from '../components/questionText'
import { communityLinks } from './communityLinks'
import { useUser } from '../context/UserContext'
import { useComments, useDeleteComment, useDeleteQuestion, useQuestions } from '../queries'

function Section({ title, empty, children }) {
  return (
    <section>
      <h2 className='pb-2 border-b-2 border-pencil'>{title}</h2>
      {children.length ? <ul>{children}</ul> : <p className='py-3 text-pencil-dim'>{empty}</p>}
    </section>
  )
}

function AnswerEntry({ comment, question }) {
  return (
    <Link to={`/community/${comment.questionId}`} className='block py-3 hover:bg-ink-pale/50'>
      <span className='block text-lg wrap-anywhere'>{comment.comment}</span>
      <span className='block text-pencil-dim wrap-anywhere'>
        {count(comment.agree.length, 'like')}{question && `, on “${question.question}”`}
      </span>
    </Link>
  )
}

const row = 'ruled flex justify-between items-center gap-3 [&>a]:flex-1 [&>a]:min-w-0'

export default function YourPosts() {
  const { user } = useUser()
  const questions = useQuestions()
  const comments = useComments()
  const deleteQuestion = useDeleteQuestion()
  const deleteComment = useDeleteComment()

  const isLoaded = questions.data && comments.data
  const questionOf = comment => questions.data.find(each => each._id === comment.questionId)
  const isMine = each => each.user === user._id

  return (
    <Screen
      top={
        <>
          <h1>Community</h1>
          <LinkTabs label='Community' links={communityLinks} />
        </>
      }
    >
      <ErrorMessage error={deleteQuestion.error || deleteComment.error} />
      {!isLoaded && <QueryStatus query={questions.data ? comments : questions} />}
      {isLoaded && (
        <>
          <Section title='Questions you asked' empty='You haven’t asked anything yet.'>
            {questions.data.filter(isMine).map(each => (
              <li key={each._id} className={row}>
                <QuestionEntry question={each} />
                <ConfirmButton label='Delete' title='Delete this question?' action='Delete' disabled={deleteQuestion.isPending} onConfirm={() => deleteQuestion.mutate(each._id)}>
                  Its answers and likes will be deleted too.
                </ConfirmButton>
              </li>
            ))}
          </Section>
          <Section title='Your answers' empty='You haven’t answered a question yet.'>
            {comments.data.filter(isMine).map(each => (
              <li key={each._id} className={row}>
                <AnswerEntry comment={each} question={questionOf(each)} />
                <ConfirmButton label='Delete' title='Delete this answer?' action='Delete' disabled={deleteComment.isPending} onConfirm={() => deleteComment.mutate(each._id)}>
                  Its likes will be deleted too.
                </ConfirmButton>
              </li>
            ))}
          </Section>
          <Section title='Questions you like' empty='You haven’t liked a question yet.'>
            {questions.data.filter(each => each.likes.includes(user._id)).map(each => (
              <li key={each._id} className='ruled'><QuestionEntry question={each} /></li>
            ))}
          </Section>
          <Section title='Answers you agree with' empty='You haven’t agreed with an answer yet.'>
            {comments.data.filter(each => each.agree.includes(user._id)).map(each => (
              <li key={each._id} className='ruled'><AnswerEntry comment={each} question={questionOf(each)} /></li>
            ))}
          </Section>
        </>
      )}
    </Screen>
  )
}
