import { useState } from 'react'
import Picture from '../components/Picture'
import Screen from '../components/Screen'
import { ErrorMessage } from '../components/QueryStatus'
import { useUser } from '../context/UserContext'
import { units } from '../units'

export default function Auth() {
  const { signup, login, demo, errMsg, resetAuthErr } = useUser()
  const [isLogin, setIsLogin] = useState(false)
  const [inputs, setInputs] = useState({ username: '', password: '', referral: '' })

  function toggleForm() {
    setIsLogin(prev => !prev)
    resetAuthErr()
  }

  function handleChange(event) {
    const { name, value } = event.target
    setInputs(prev => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const submit = isLogin ? login : signup
    submit(inputs)
  }

  return (
    <Screen
      top={
        <>
          <h1>Your workout logbook</h1>
          <Picture kind='barbell' weight={units.sample} />
          <p className='text-pencil-dim'>Write down every set, see what you lifted last time, and share workouts with others.</p>
        </>
      }
    >
      <form className='flex flex-col gap-4 w-full max-w-sm mx-auto' onSubmit={handleSubmit}>
        <h2>{isLogin ? 'Log in' : 'Create an account'}</h2>
        <label className='font-semibold'>
          Username
          <input className='field mt-1 font-normal' name='username' value={inputs.username} onChange={handleChange} autoComplete='username' autoCapitalize='none' required />
        </label>
        <label className='font-semibold'>
          Password
          <input
            className='field mt-1 font-normal'
            name='password'
            type='password'
            value={inputs.password}
            onChange={handleChange}
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
          />
          {!isLogin && <span className='block mt-1 text-sm font-normal text-pencil-dim'>At least 8 characters</span>}
        </label>
        {/* catches bots, which fill in every field. The server refuses a signup that has it */}
        {!isLogin && (
          <div className='absolute -left-[9999px]' aria-hidden='true'>
            <label>
              Leave this empty
              <input name='referral' value={inputs.referral} onChange={handleChange} tabIndex={-1} autoComplete='off' />
            </label>
          </div>
        )}
        <ErrorMessage text={errMsg} />
        <button className='button button-action'>{isLogin ? 'Log in' : 'Sign up'}</button>
        <button type='button' className='button-plain text-action justify-center' onClick={toggleForm}>
          {isLogin ? 'New here? Create an account' : 'Already have an account? Log in'}
        </button>
        <div className='pt-5 border-t border-pencil-dim flex flex-col gap-3'>
          <p>Just looking? See a logbook with ten weeks of workouts. You don’t need an account.</p>
          <button type='button' className='button border-2 border-action text-action' onClick={demo}>Try the demo</button>
        </div>
      </form>
    </Screen>
  )
}
