import { useState } from 'react'
import { Link } from 'react-router'
import { UserCircleIcon } from '@heroicons/react/24/outline'
import { ChatBubbleBottomCenterTextIcon, HandThumbUpIcon } from '@heroicons/react/24/solid'
import Tags from './Tags'
import RadioGroup from '../RadioGroup'
import { ErrorMessage, QueryStatus } from '../QueryStatus'
import { useAddQuestion, useQuestions } from '../../queries'

const subcategories = {
  weights: ['abs', 'arms', 'back', 'calves', 'chest', 'legs', 'shoulders'],
  cardio: ['running', 'biking', 'hiking', 'walking', 'stairs', 'swimming', 'rowing']
}
const sorts = {
  'most-commented': (a, b) => b.comments.length - a.comments.length,
  'least-commented': (a, b) => a.comments.length - b.comments.length,
  'most-liked': (a, b) => b.likes.length - a.likes.length,
  'least-liked': (a, b) => a.likes.length - b.likes.length
}
const sortOptions = [
  ['most-commented', 'Most Commented'],
  ['least-commented', 'Least Commented'],
  ['most-liked', 'Most Liked'],
  ['least-liked', 'Least Liked']
]
const emptyQuestion = { question: '', category: '', subcategory: '' }

function QuestionForm() {
  const addQuestion = useAddQuestion()
  const [inputs, setInputs] = useState(emptyQuestion)

  function handleChange(event) {
    const { name, value } = event.target
    // each category has its own subcategories
    setInputs(prev => ({ ...prev, ...(name === 'category' && { subcategory: '' }), [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    addQuestion.mutate(inputs, { onSuccess: () => setInputs(emptyQuestion) })
  }

  return (
    <form onSubmit={handleSubmit} className='w-11/12 p-4 m-4 gap-4 rounded-lg border-2 border-stone-500 grid grid-cols-2'>
      <label className='flex flex-col gap-2 items-center p-2 text-sm'>
        Ask a Question:
        <textarea className='textarea w-11/12 h-full' name='question' value={inputs.question} onChange={handleChange} maxLength={2000} required />
      </label>
      <div className='flex flex-col p-1 gap-2'>
        <label className='flex flex-col items-start gap-2 text-xs font-semibold'>
          <span className='bg-purple-200 text-purple-900 px-2.5 py-0.5 rounded-sm'>Category:</span>
          <select className='select w-full' name='category' value={inputs.category} onChange={handleChange}>
            <option value=''>Other</option>
            <option value='cardio'>Cardio</option>
            <option value='weights'>Weights</option>
          </select>
        </label>
        <label className='flex flex-col items-start gap-2 text-xs font-semibold'>
          <span className='bg-pink-200 text-pink-900 px-2.5 py-0.5 rounded-sm'>Subcategory:</span>
          <select className='select w-full' name='subcategory' value={inputs.subcategory} onChange={handleChange}>
            <option value=''>other</option>
            {subcategories[inputs.category]?.map(each => <option key={each} value={each}>{each}</option>)}
          </select>
        </label>
        <button className='btn btn-outline btn-sm border-current text-emerald-400' disabled={addQuestion.isPending}>Submit Question</button>
        <ErrorMessage error={addQuestion.error} />
      </div>
    </form>
  )
}

function QuestionTile({ question }) {
  return (
    <div className='carousel-item text-stone-300 flex-col items-center justify-between w-80 border-2 border-zinc-600 bg-neutral rounded-xl p-2.5'>
      <div className='flex items-center justify-between w-full gap-2'>
        <Tags category={question.category} subcategory={question.subcategory} />
        <span className='flex items-center gap-1 text-sky-200'>
          <UserCircleIcon className='h-4 w-4 text-sky-400' />
          {question.username}
        </span>
      </div>
      <h2>{question.question}</h2>
      <div className='flex w-full items-center justify-between'>
        <span className='badge badge-outline text-emerald-500'><HandThumbUpIcon className='h-5 w-5' />{question.likes.length}</span>
        <span className='flex gap-1'><ChatBubbleBottomCenterTextIcon className='h-5 w-5' />{question.comments.length}</span>
        <Link to={`/forum/${question._id}`} className='btn btn-xs bg-emerald-400 text-slate-700 border-emerald-600'>View</Link>
      </div>
    </div>
  )
}

export default function ForumAll() {
  const query = useQuestions()
  const [sort, setSort] = useState('')

  const questions = sort ? query.data?.toSorted(sorts[sort]) : query.data

  return (
    <>
      <h1>Forum All</h1>
      <QuestionForm />
      <div className='flex flex-wrap items-center gap-3'>
        Sort by:
        <RadioGroup className='flex flex-wrap gap-3' name='question-sort' options={sortOptions} value={sort} onChange={setSort} />
      </div>
      <div className='carousel carousel-center gap-2 bg-neutral rounded-box w-11/12 mt-4 p-2 h-64'>
        {!questions && <QueryStatus query={query} />}
        {questions?.length === 0 && 'no questions, be the first to ask a question'}
        {questions?.map(each => <QuestionTile key={each._id} question={each} />)}
      </div>
    </>
  )
}
