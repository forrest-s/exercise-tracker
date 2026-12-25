import { useState } from 'react'
import QuestionEntry from '../components/QuestionEntry'
import Screen from '../components/Screen'
import { LinkTabs } from '../components/Tabs'
import { ErrorMessage, QueryStatus } from '../components/QueryStatus'
import { communityLinks } from './communityLinks'
import { useAddQuestion, useQuestions } from '../queries'

const subcategories = {
  weights: ['abs', 'arms', 'back', 'calves', 'chest', 'legs', 'shoulders'],
  cardio: ['running', 'biking', 'hiking', 'walking', 'stairs', 'swimming', 'rowing']
}
const sorts = {
  // ids start with the time they were made
  newest: (a, b) => b._id.localeCompare(a._id),
  'most-answers': (a, b) => b.comments.length - a.comments.length,
  'fewest-answers': (a, b) => a.comments.length - b.comments.length,
  'most-liked': (a, b) => b.likes.length - a.likes.length,
  'least-liked': (a, b) => a.likes.length - b.likes.length
}
const sortOptions = [
  ['newest', 'Newest'],
  ['most-answers', 'Most answers'],
  ['fewest-answers', 'Fewest answers'],
  ['most-liked', 'Most liked'],
  ['least-liked', 'Least liked']
]
const emptyQuestion = { question: '', category: '', subcategory: '' }

function QuestionForm({ onDone }) {
  const addQuestion = useAddQuestion()
  const [inputs, setInputs] = useState(emptyQuestion)

  function handleChange(event) {
    const { name, value } = event.target
    // each category has its own subcategories
    setInputs(prev => ({ ...prev, ...(name === 'category' && { subcategory: '' }), [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    addQuestion.mutate(inputs, { onSuccess: onDone })
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4 pb-6 border-b-2 border-pencil'>
      <label className='font-semibold'>
        Your question
        <textarea className='field mt-1 py-2 font-normal min-h-28' name='question' value={inputs.question} onChange={handleChange} maxLength={2000} autoFocus required />
      </label>
      <div className='flex gap-3'>
        <label className='flex-1 min-w-0 font-semibold'>
          Category
          <select className='field mt-1 font-normal' name='category' value={inputs.category} onChange={handleChange}>
            <option value=''>Other</option>
            <option value='weights'>Weights</option>
            <option value='cardio'>Cardio</option>
          </select>
        </label>
        {inputs.category && (
          <label className='flex-1 min-w-0 font-semibold'>
            Topic
            <select className='field mt-1 font-normal capitalize' name='subcategory' value={inputs.subcategory} onChange={handleChange}>
              <option value=''>Other</option>
              {subcategories[inputs.category].map(each => <option key={each} value={each}>{each}</option>)}
            </select>
          </label>
        )}
      </div>
      <ErrorMessage error={addQuestion.error} />
      <div className='flex gap-3'>
        <button className='button button-action' disabled={addQuestion.isPending}>Post question</button>
        <button type='button' className='button-plain text-action px-2' onClick={onDone}>Cancel</button>
      </div>
    </form>
  )
}

export default function Community() {
  const query = useQuestions()
  const [sort, setSort] = useState('newest')
  const [isAsking, setIsAsking] = useState(false)

  return (
    <Screen
      top={
        <>
          <h1>Community</h1>
          <LinkTabs label='Community' links={communityLinks} />
        </>
      }
    >
      {isAsking
        ? <QuestionForm onDone={() => setIsAsking(false)} />
        : <button className='button button-action self-stretch md:self-start' onClick={() => setIsAsking(true)}>Ask a question</button>}
      {!query.data && <QueryStatus query={query} />}
      {query.data?.length === 0 && <p>Nobody has asked anything yet. Yours can be the first question.</p>}
      {query.data?.length > 0 && (
        <>
          <label className='flex items-center gap-2 text-pencil-dim'>
            Sort by
            <select className='min-h-11 text-pencil font-semibold bg-paper' value={sort} onChange={event => setSort(event.target.value)}>
              {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <ul className='border-t-2 border-pencil'>
            {query.data.toSorted(sorts[sort]).map(each => <li key={each._id} className='ruled'><QuestionEntry question={each} /></li>)}
          </ul>
        </>
      )}
    </Screen>
  )
}
