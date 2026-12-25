// The database always holds pounds and miles, so workouts can be shared between people who use
// different units. Sets are converted when they are loaded and saved, and everything in between
// works with the numbers the user sees.
export const systems = {
  us: {
    id: 'us',
    weight: 'lb', weightName: 'pounds', poundsPer: 1, weightStep: 5,
    distance: 'mi', distanceName: 'miles', milesPer: 1, distanceStep: .25, pace: 'per mile',
    bar: 45, plates: [45, 35, 25, 10, 5, 2.5],
    startWeights: { dumbbell: 10, kettlebell: 10, machine: 20 },
    // for the pictures: one slab of a machine, the biggest dumbbell, and the barbell on the login page
    slab: 20, bigDumbbell: 100, sample: 185
  },
  metric: {
    id: 'metric',
    weight: 'kg', weightName: 'kilograms', poundsPer: 2.20462262185, weightStep: 2.5,
    distance: 'km', distanceName: 'kilometers', milesPer: .621371192237, distanceStep: .5, pace: 'per km',
    bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25],
    startWeights: { dumbbell: 5, kettlebell: 8, machine: 10 },
    slab: 10, bigDumbbell: 45, sample: 100
  }
}

// read once: changing the units reloads the page
export const units = systems[globalThis.localStorage?.getItem('units')] ?? systems.us

export function changeUnits(id) {
  localStorage.setItem('units', id)
  location.reload()
}

const round = value => Math.round(value * 100) / 100

// 135 lb shows as 61.23 kg, which is not exactly 135 lb. When a value is as close to a round one as
// rounding can explain, that is what it was, so editing a workout in other units doesn't change it
function toStored(value, per, step) {
  if (per === 1) return value
  const exact = value * per
  const nearest = round(Math.round(exact / step) * step)
  return Math.abs(exact - nearest) <= .005 * per ? nearest : exact
}

export function loadSet({ miles, ...set }, system = units) {
  return {
    ...set,
    ...(set.weight !== undefined && { weight: round(set.weight / system.poundsPer) }),
    ...(miles !== undefined && { distance: round(miles / system.milesPer) })
  }
}

export function storeSet({ distance, ...set }, system = units) {
  return {
    ...set,
    ...(set.weight !== undefined && { weight: toStored(set.weight, system.poundsPer, .05) }),
    ...(distance !== undefined && { miles: toStored(distance, system.milesPer, .01) })
  }
}

const withSets = convert => (exercise, system) => ({ ...exercise, sets: exercise.sets.map(set => convert(set, system)) })
export const loadExercise = withSets(loadSet)
export const storeExercise = withSets(storeSet)
