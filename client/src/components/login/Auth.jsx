import { useState } from 'react'
import AuthForm from './AuthForm'
import { useUser } from '../../context/UserContext'

export default function Auth() {
  const { signup, login, errMsg, resetAuthErr } = useUser()
  const [isLogin, setIsLogin] = useState(false)

  function toggleForm() {
    setIsLogin(prev => !prev)
    resetAuthErr()
  }

  return (
    <div className='flex flex-col items-center gap-8 pt-10 m-10'>
      <div className='flex flex-col items-center gap-4'>
        <h1 className='tracking-wider underline underline-offset-8'>Exercise Tracker</h1>
        <p className='text-center m-1 p-1'>Sign up or Log in<br />track/share your exercises<br />ask questions in the forum</p>
        <button className={`btn btn-outline ${isLogin ? 'btn-error' : 'btn-success'}`} onClick={toggleForm}>
          {isLogin ? 'Not a member?' : 'Already a member?'}
        </button>
      </div>
      <AuthForm isLogin={isLogin} onSubmit={isLogin ? login : signup} errMsg={errMsg} />
    </div>
  )
}
