import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import userAxios from './api'
import { toDay } from './dates'
import { kindOf } from './lifts'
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

// exercise categories and their ids in the wger api
export const categoryIds = { abs: 10, arms: 8, back: 12, calves: 14, chest: 11, legs: 9, shoulders: 13, cardio: 15 }
const ENGLISH = 2
// the wger ids of the equipment the app has a picture for
const kindsByEquipment = [[10, 'kettlebell'], [3, 'dumbbell'], [1, 'barbell'], [12, 'machine']]

function catalogKind(name, equipment) {
  const found = kindsByEquipment.find(([id]) => equipment.some(each => each.id === id))
  // a quarter of the exercises don't say what they use, so those are matched by name
  return found?.[1] ?? kindOf({ name, equipment: equipment.length ? 'bodyweight' : undefined, sets: [] })
}

async function getCatalog(category) {
  const exercises = []
  let url = `https://wger.de/api/v2/exerciseinfo/?category=${categoryIds[category]}&limit=300`
  while (url) {
    const { data } = await axios.get(url)
    data.results.forEach(each => {
      const english = each.translations.find(translation => translation.language === ENGLISH)
      if (english) {
        const equipment = category === 'cardio' ? 'cardio' : catalogKind(english.name, each.equipment)
        exercises.push({ id: each.uuid, name: english.name, equipment })
      }
    })
    url = data.next
  }
  return exercises.sort((a, b) => a.name.localeCompare(b.name))
}

// the exercises to pick from in a category, loaded once
export const useCatalog = category =>
  useQuery({
    queryKey: ['catalog', category],
    queryFn: () => getCatalog(category),
    enabled: Boolean(category),
    staleTime: Infinity,
    gcTime: Infinity
  })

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
