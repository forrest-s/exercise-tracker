import { useState } from 'react'
import FloatingInput from '../FloatingInput'

export default function AuthForm({ isLogin, onSubmit, errMsg }) {
  const [inputs, setInputs] = useState({ username: '', password: '' })

  function handleChange(event) {
    const { name, value } = event.target
    setInputs(prev => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit(inputs)
  }

  return (
    <form className='w-80 pt-10 flex flex-col items-center' onSubmit={handleSubmit}>
      <FloatingInput
        className='w-3/4'
        label='Username'
        name='username'
        value={inputs.username}
        onChange={handleChange}
        autoComplete='username'
        required
      />
      <FloatingInput
        className='w-3/4'
        label='Password'
        name='password'
        type='password'
        value={inputs.password}
        onChange={handleChange}
        minLength={isLogin ? undefined : 8}
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        required
      />
      <button className='mt-10 mb-2 btn px-10 btn-outline btn-info'>{isLogin ? 'Login' : 'Sign up'}</button>
      {errMsg && <p role='alert' className='alert alert-error'>{errMsg}</p>}
    </form>
  )
}
