import { useState } from 'react'
import axios from 'axios'
import { useQueryClient } from '@tanstack/react-query'
import { errorText } from '../api'
import { forgetOfflineData } from '../offline'
import { UserContext } from './UserContext'

export default function UserProvider({ children }) {
  const queryClient = useQueryClient()
  const [errMsg, setErrMsg] = useState('')
  const [{ user, token }, setLogin] = useState(() => ({
    user: JSON.parse(localStorage.getItem('user')) || {},
    token: localStorage.getItem('token') || ''
  }))

  async function authenticate(url, credentials) {
    setErrMsg('')
    try {
      const { user, token } = (await axios.post(url, credentials)).data
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setLogin({ user, token })
    }
    catch (err) {
      setErrMsg(errorText(err))
    }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    // the next user must not see this user's data
    queryClient.clear()
    forgetOfflineData()
    setLogin({ user: {}, token: '' })
  }

  const value = {
    user,
    token,
    errMsg,
    signup: credentials => authenticate('/auth/signup', credentials),
    login: credentials => authenticate('/auth/login', credentials),
    demo: () => authenticate('/auth/demo'),
    logout,
    resetAuthErr: () => setErrMsg('')
  }

  return <UserContext value={value}>{children}</UserContext>
}
