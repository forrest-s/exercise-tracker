import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import userAxios from './api'
import { toDay } from './dates'
import { loadExercise, storeExercise } from './units'

const get = url => userAxios.get(url).then(res => res.data)

// dates come from the api as full timestamps, the app only uses the day
const loadWorkout = workout => ({
  ...workout,
  date: workout.date.slice(0, 10),
  exercises: workout.exercises.map(each => loadExercise(each))
})
const storeWorkout = workout => ({ ...workout, exercises: workout.exercises.map(each => storeExercise(each)) })
const loadWorkouts = workouts => workouts.map(loadWorkout)
const loadShared = shared => shared.map(each => ({ ...each, sharedWorkout: loadWorkout(each.sharedWorkout) }))
const loadExercises = exercises => exercises.map(each => loadExercise(each))

export const useWorkouts = () =>
  useQuery({ queryKey: ['workouts'], queryFn: () => get('/api/workout'), select: loadWorkouts })
// without the ones planned for a later day
export function usePastWorkouts() {
  const query = useWorkouts()
  const today = toDay(new Date())
  return { ...query, data: query.data?.filter(each => each.date <= today) }
}
export const useWorkout = id =>
  useQuery({ queryKey: ['workout', id], queryFn: () => get(`/api/workout/${id}`), select: loadWorkout })
export const useSharedWorkouts = () =>
  useQuery({ queryKey: ['shared'], queryFn: () => get('/api/workout/shared'), select: loadShared })
export const useExercises = () =>
  useQuery({ queryKey: ['exercises'], queryFn: () => get('/api/exercise'), select: loadExercises })
export const useTemplates = () =>
  useQuery({
    queryKey: ['templates'],
    queryFn: () => get('/api/template'),
    select: templates => templates.toSorted((a, b) => a.name.localeCompare(b.name))
  })
export const useQuestions = () =>
  useQuery({ queryKey: ['questions'], queryFn: () => get('/api/forum') })
export const useQuestion = id =>
  useQuery({ queryKey: ['questions', id], queryFn: () => get(`/api/forum/${id}`) })
export const useComments = () =>
  useQuery({ queryKey: ['comments'], queryFn: () => get('/api/comment') })
export const useQuestionComments = id =>
  useQuery({ queryKey: ['comments', id], queryFn: () => get(`/api/comment/${id}`) })

// every exercise there is to pick from, loaded once
export const useCatalog = () =>
  useQuery({ queryKey: ['catalog'], queryFn: () => get('/api/catalog'), staleTime: Infinity, gcTime: Infinity })

// a change to the data, which then reloads every query whose key starts with one of the names
function useChange(mutationFn, names) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async variables => (await mutationFn(variables)).data,
    onSuccess: () => Promise.all(names.map(name => queryClient.invalidateQueries({ queryKey: [name] })))
  })
}

export const useAddWorkout = () =>
  useChange(workout => userAxios.post('/api/workout', storeWorkout(workout)), ['workouts', 'exercises'])
export const useUpdateWorkout = () =>
  useChange(
    ({ id, ...workout }) => userAxios.put(`/api/workout/${id}`, storeWorkout(workout)),
    ['workout', 'workouts', 'shared', 'exercises']
  )
export const useDeleteWorkout = () =>
  useChange(id => userAxios.delete(`/api/workout/${id}`), ['workouts', 'shared'])
export const useSetShared = () =>
  useChange(
    ({ id, isShared }) => isShared
      ? userAxios.post('/api/workout/shared', { sharedWorkout: id })
      : userAxios.delete(`/api/workout/${id}/shared`),
    ['workout', 'workouts', 'shared']
  )
export const useLikeShared = () =>
  useChange(id => userAxios.put(`/api/workout/shared/${id}`), ['shared'])
// a new template when there is no id
export const useSaveTemplate = () =>
  useChange(
    ({ id, ...template }) => id ? userAxios.put(`/api/template/${id}`, template) : userAxios.post('/api/template', template),
    ['templates']
  )
export const useDeleteTemplate = () =>
  useChange(id => userAxios.delete(`/api/template/${id}`), ['templates'])
export const useAddQuestion = () =>
  useChange(question => userAxios.post('/api/forum', question), ['questions'])
export const useLikeQuestion = () =>
  useChange(id => userAxios.put(`/api/forum/${id}/like`), ['questions'])
export const useDeleteQuestion = () =>
  useChange(id => userAxios.delete(`/api/forum/${id}`), ['questions', 'comments'])
export const useAddComment = () =>
  useChange(
    ({ questionId, comment }) => userAxios.post(`/api/forum/${questionId}`, { comment }),
    ['questions', 'comments']
  )
export const useLikeComment = () =>
  useChange(
    ({ questionId, id }) => userAxios.put(`/api/forum/${questionId}/comments/${id}`),
    ['comments']
  )
export const useDeleteComment = () =>
  useChange(id => userAxios.delete(`/api/comment/${id}`), ['questions', 'comments'])
