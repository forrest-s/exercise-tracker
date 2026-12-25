import { units } from './units.js'

// the kinds of exercise the app can draw
export const kinds = [
  ['barbell', 'Barbell'],
  ['dumbbell', 'Dumbbell'],
  ['kettlebell', 'Kettlebell'],
  ['machine', 'Machine or cable'],
  ['bodyweight', 'Bodyweight or other'],
  ['cardio', 'Cardio']
]

// the plates on each side of the bar, heaviest first. rest is what no plate is small enough for
export function platesPerSide(weight, { bar, plates: sizes } = units) {
  let rest = Math.max(0, (weight - bar) / 2)
  const plates = []
  for (const plate of sizes) {
    while (rest >= plate) {
      plates.push(plate)
      rest -= plate
    }
  }
  return { plates, rest: Math.round(rest * 100) / 100 }
}

const most = (exercise, measure) => Math.max(0, ...exercise.sets.map(set => set[measure] || 0))
const heaviest = exercise => most(exercise, 'weight')

const namePatterns = [
  ['dumbbell', /dumbbell|\bdb\b/i],
  ['kettlebell', /kettlebell|\bkb\b/i],
  ['machine', /machine|cable|pull-?down|push-?down|leg (press|curl|extension)|pec deck|smith/i],
  ['barbell', /barbell/i]
]
// lifts that are done with a barbell when they have weight and name nothing else
const barbellLifts = /deadlift|squat|bench press|overhead press|military press|power clean|bent.?over row/i

// exercises saved before equipment was recorded are matched by name
export function kindOf(exercise) {
  if (exercise.equipment) return exercise.equipment
  const named = namePatterns.find(([, pattern]) => pattern.test(exercise.name))
  if (named) return named[0]
  return heaviest(exercise) > 0 && barbellLifts.test(exercise.name) ? 'barbell' : 'bodyweight'
}

// negative when a stands for a workout better than b: the heaviest, then the longest cardio, then the most reps
export const compareSets = (a, b) =>
  b.weight - a.weight || (b.seconds || 0) - (a.seconds || 0) || (b.reps || 0) - (a.reps || 0)

export function topSet(workout) {
  const sets = workout.exercises.flatMap(exercise => exercise.sets.map(({ weight, reps, distance, seconds }) => ({
    name: exercise.name,
    kind: kindOf(exercise),
    weight: weight || 0,
    ...(seconds === undefined ? { reps } : { distance: distance || 0, seconds })
  })))
  return sets.toSorted(compareSets)[0] ?? null
}

// 28:48, or 1:05:00 from an hour on
export function clock(seconds) {
  const total = Math.round(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  const pad = number => String(number).padStart(2, '0')
  return `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(total % 60)}`
}
export const timeText = seconds => seconds % 60 || seconds >= 3600 ? clock(seconds) : `${seconds / 60} min`

export const isCardioSet = set => set.seconds !== undefined

// 3 mi in 28:48, or whichever of the two is known
export const cardioText = ({ distance, seconds }) =>
  [distance > 0 && `${distance} ${units.distance}`, (seconds > 0 || !distance) && timeText(seconds)].filter(Boolean).join(' in ')

// minutes per mile or kilometer, or null without a distance and a time
export const pace = ({ distance, seconds }) => distance > 0 && seconds > 0 ? clock(seconds / distance) : null

export function describeSet({ name, ...set }) {
  if (isCardioSet(set)) return `${name}, ${cardioText(set)}`
  return set.weight > 0 ? `${name}, ${set.weight} ${units.weight}` : `${name}, ${set.reps} ${set.reps === 1 ? 'rep' : 'reps'}`
}

export function shortSet(set) {
  if (isCardioSet(set)) return cardioText(set)
  return set.weight > 0 ? `${set.weight} × ${set.reps}` : String(set.reps)
}

export const newestFirst = workouts =>
  workouts.toSorted((a, b) => b.date.localeCompare(a.date) || String(b.createdOn).localeCompare(String(a.createdOn)))

const nameKey = exercise => exercise.name.trim().toLowerCase()
// exercises count as the same when their names do. Some old ones have no name
export const isSameExercise = (a, b) => Boolean(a.name && b.name) && nameKey(a) === nameKey(b)

// every exercise the user has done, as it was the last time. The key is the lower case name
export function historyOf(workouts, exercises) {
  const history = new Map()
  const all = [...newestFirst(workouts).flatMap(workout => workout.exercises), ...exercises.toReversed()]
  for (const exercise of all) {
    if (exercise.name && !history.has(nameKey(exercise))) history.set(nameKey(exercise), exercise)
  }
  return history
}
// nothing when it was logged as a lift then and as cardio now, or the other way around
export function lastTime(history, exercise) {
  const last = history.get(nameKey(exercise))
  return last && (last.equipment === 'cardio') === (exercise.equipment === 'cardio') ? last : undefined
}

// the latest cardio sets of an exercise, each with its date
export const earlierCardio = (workouts, exercise) =>
  newestFirst(workouts).flatMap(({ date, exercises }) => exercises
    .filter(each => isSameExercise(each, exercise))
    .flatMap(each => each.sets.filter(isCardioSet).map(set => ({ ...set, date }))))

// how a workout's top set beats every earlier one of the same exercise, like '10 lb more', or null if it doesn't
export function improvement(workout, workouts) {
  const top = topSet(workout)
  if (!top) return null
  const measure = top.weight ? 'weight' : top.distance ? 'distance' : top.seconds ? 'seconds' : null
  if (!measure) return null
  const earlier = workouts
    .filter(each => each._id !== workout._id && each.date <= workout.date)
    .flatMap(each => each.exercises)
    .filter(each => isSameExercise(each, top))
  const best = Math.max(0, ...earlier.map(each => most(each, measure)))
  const better = Math.round((top[measure] - best) * 100) / 100
  // cardio logged without a distance or time before is nothing to compare with
  if (better <= 0 || !earlier.length || (measure !== 'weight' && !best)) return null
  if (measure === 'weight') return `${better} ${units.weight} more`
  return measure === 'distance' ? `${better} ${units.distance} farther` : `${timeText(better)} longer`
}

// cardio that usually has a distance
const goesFar = /run|jog|walk|cycl|bike|swim|row|treadmill|ellip|ski machine|hik/i

function firstSet({ name, equipment }) {
  if (equipment === 'cardio') return { distance: goesFar.test(name) ? 1 : 0, seconds: 600 }
  const weight = equipment === 'barbell' ? units.bar : units.startWeights[equipment] ?? 0
  return { weight, reps: 8 }
}

// what the next set starts at: the same set last time, else the set just done
export function nextSet(exercise, last) {
  const previous = exercise.sets.at(-1)
  const same = last?.sets[exercise.sets.length]
  const isCardio = exercise.equipment === 'cardio'
  const load = isCardio ? 'distance' : 'weight'
  const start = previous && (!same || previous[load] !== (last.sets[exercise.sets.length - 1]?.[load] || 0))
    ? previous
    : same || last?.sets.at(-1)
  if (!start) return firstSet(exercise)
  return isCardio
    ? { distance: start.distance || 0, seconds: start.seconds || 0 }
    : { weight: start.weight || 0, reps: start.reps || 0 }
}
