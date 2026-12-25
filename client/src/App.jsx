import { Navigate, Outlet, Route, Routes, useParams } from 'react-router'
import Layout from './components/Layout'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Log from './pages/Log'
import Workouts from './pages/Workouts'
import Workout from './pages/Workout'
import EditWorkout from './pages/EditWorkout'
import Templates from './pages/Templates'
import EditTemplate from './pages/EditTemplate'
import Progress from './pages/Progress'
import ExerciseProgress from './pages/ExerciseProgress'
import Community from './pages/Community'
import Question from './pages/Question'
import SharedWorkouts from './pages/SharedWorkouts'
import YourPosts from './pages/YourPosts'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'
import { useUser } from './context/UserContext'

// addresses from before the redesign, so bookmarks keep working
function OldWorkoutLink() {
  return <Navigate to={`/workouts/${useParams().workoutId}`} replace />
}
function OldQuestionLink() {
  return <Navigate to={`/community/${useParams().forumId}`} replace />
}

export default function App() {
  const { token, user } = useUser()

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={token ? <Home /> : <Auth />} />
        <Route element={token ? <Outlet /> : <Navigate to='/' replace />}>
          <Route path='log' element={<Log key={user._id} />} />
          <Route path='workouts' element={<Workouts />} />
          <Route path='workouts/:workoutId' element={<Workout />} />
          <Route path='workouts/:workoutId/edit' element={<EditWorkout />} />
          <Route path='templates' element={<Templates />} />
          <Route path='templates/new' element={<EditTemplate />} />
          <Route path='templates/:templateId' element={<EditTemplate />} />
          <Route path='progress' element={<Progress />} />
          <Route path='progress/exercise' element={<ExerciseProgress />} />
          <Route path='settings' element={<Settings />} />
          <Route path='community' element={<Community />} />
          <Route path='community/shared' element={<SharedWorkouts />} />
          <Route path='community/yours' element={<YourPosts />} />
          <Route path='community/:questionId' element={<Question />} />

          <Route path='profile' element={<Navigate to='/' replace />} />
          <Route path='profile/user' element={<Navigate to='/log' replace />} />
          <Route path='profile/workouts' element={<Navigate to='/workouts' replace />} />
          <Route path='profile/workouts/:workoutId' element={<OldWorkoutLink />} />
          <Route path='forum' element={<Navigate to='/community/yours' replace />} />
          <Route path='forum/public' element={<Navigate to='/community' replace />} />
          <Route path='forum/share' element={<Navigate to='/community/shared' replace />} />
          <Route path='forum/:forumId' element={<OldQuestionLink />} />
          <Route path='*' element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
