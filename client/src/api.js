import axios from 'axios'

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
      window.location.assign('/')
    }
    return Promise.reject(err)
  }
)

export const errorText = err => err.response?.data?.errMsg || 'Could not reach the server. Please try again.'

export default userAxios
