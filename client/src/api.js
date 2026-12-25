import axios from 'axios'
import { forgetOfflineData } from './offline'

// axios instance for /api calls. Adds the login token and signs out when it has expired
const userAxios = axios.create()

userAxios.interceptors.request.use(config => {
  config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`
  return config
})

userAxios.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      forgetOfflineData().finally(() => window.location.assign('/'))
    }
    return Promise.reject(err)
  }
)

export const errorText = err => err.response?.data?.errMsg ||
  (navigator.onLine ? 'Could not reach the server. Please try again.' : 'You’re offline. Try again when you have a connection.')

export default userAxios
