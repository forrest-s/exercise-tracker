// the kinds of exercise the app can draw
export const kinds = [
  ['barbell', 'Barbell'],
  ['dumbbell', 'Dumbbell'],
  ['kettlebell', 'Kettlebell'],
  ['machine', 'Machine or cable'],
  ['bodyweight', 'Bodyweight or other']
]

export const BAR = 45
const PLATES = [45, 35, 25, 10, 5, 2.5]

// the plates on each side of the bar, heaviest first. rest is what no plate is small enough for
export function platesPerSide(weight) {
  let rest = Math.max(0, (weight - BAR) / 2)
  const plates = []
  for (const plate of PLATES) {
    while (rest >= plate) {
      plates.push(plate)
      rest -= plate
    }
  }
  return { plates, rest }
}

const heaviest = exercise => Math.max(0, ...exercise.sets.map(set => set.weight || 0))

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

// the set that stands for a workout: the heaviest, or the most reps when nothing has weight
export function topSet(workout) {
  let top = null
  for (const exercise of workout.exercises) {
    for (const set of exercise.sets) {
      const weight = set.weight || 0
      if (!top || weight > top.weight || (weight === top.weight && set.reps > top.reps)) {
        top = { name: exercise.name, kind: kindOf(exercise), weight, reps: set.reps }
      }
    }
  }
  return top
}

export const describeSet = ({ name, weight, reps }) =>
  weight > 0 ? `${name}, ${weight} lb` : `${name}, ${reps} ${reps === 1 ? 'rep' : 'reps'}`

export const shortSet = ({ weight, reps }) => weight > 0 ? `${weight} × ${reps}` : String(reps)

export const newestFirst = workouts =>
  workouts.toSorted((a, b) => b.date.localeCompare(a.date) || String(b.createdOn).localeCompare(String(a.createdOn)))

const nameKey = exercise => exercise.name.trim().toLowerCase()

// every exercise the user has done, as it was the last time. The key is the lower case name
export function historyOf(workouts, exercises) {
  const history = new Map()
  const all = [...newestFirst(workouts).flatMap(workout => workout.exercises), ...exercises.toReversed()]
  for (const exercise of all) {
    if (exercise.name && !history.has(nameKey(exercise))) history.set(nameKey(exercise), exercise)
  }
  return history
}
export const lastTime = (history, exercise) => history.get(nameKey(exercise))

// how much heavier a workout's top set is than any earlier one of the same exercise, 0 if it is no record
export function improvement(workout, workouts) {
  const top = topSet(workout)
  if (!top?.weight) return 0
  const earlier = workouts
    .filter(each => each._id !== workout._id && each.date <= workout.date)
    .flatMap(each => each.exercises)
    .filter(each => each.name && nameKey(each) === nameKey(top))
  return earlier.length ? Math.max(0, top.weight - Math.max(...earlier.map(heaviest))) : 0
}

const startWeights = { barbell: BAR, dumbbell: 10, kettlebell: 10, machine: 20, bodyweight: 0 }

// what the next set starts at: the same set last time, else the set just done
export function nextSet(exercise, last) {
  const previous = exercise.sets.at(-1)
  const same = last?.sets[exercise.sets.length]
  const start = previous && (!same || previous.weight !== (last.sets[exercise.sets.length - 1]?.weight || 0))
    ? previous
    : same || last?.sets.at(-1)
  return start
    ? { weight: start.weight || 0, reps: start.reps || 0 }
    : { weight: startWeights[exercise.equipment], reps: 8 }
}
