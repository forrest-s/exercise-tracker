import { Navigate, Outlet, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import WrongRoute from './components/WrongRoute'
import Auth from './components/login/Auth'
import Profile from './components/profile/Profile'
import ProfileHome from './components/profile/ProfileHome'
import NewWorkoutForm from './components/profile/NewWorkoutForm'
import Workouts from './components/profile/Workouts'
import WorkoutCard from './components/profile/WorkoutCard'
import Forum from './components/forum/Forum'
import ForumHome from './components/forum/ForumHome'
import ForumAll from './components/forum/ForumAll'
import ForumCard from './components/forum/ForumCard'
import ForumShare from './components/forum/ForumShare'
import { useUser } from './context/UserContext'

export default function App() {
  const { token } = useUser()

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={token ? <Navigate to='/profile' replace /> : <Auth />} />
        <Route element={token ? <Outlet /> : <Navigate to='/' replace />}>
          <Route path='profile' element={<Profile />}>
            <Route index element={<ProfileHome />} />
            <Route path='user' element={<NewWorkoutForm />} />
            <Route path='workouts' element={<Workouts />} />
            <Route path='workouts/:workoutId' element={<WorkoutCard />} />
          </Route>
          <Route path='forum' element={<Forum />}>
            <Route index element={<ForumHome />} />
            <Route path='public' element={<ForumAll />} />
            <Route path='share' element={<ForumShare />} />
            <Route path=':forumId' element={<ForumCard />} />
          </Route>
          <Route path='*' element={<WrongRoute />} />
        </Route>
      </Route>
    </Routes>
  )
}
