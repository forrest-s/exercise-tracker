import { cardioText, clock, historyOf, isCardioSet, isSameExercise, kindOf, newestFirst, shortSet, timeText, topSet } from './lifts.js'
import { units } from './units.js'

const sum = (sets, of) => sets.reduce((total, set) => total + of(set), 0)
const weightText = (value, decimals = 0) => `${value.toLocaleString('en-US', { maximumFractionDigits: decimals })} ${units.weight}`
const reps = value => `${value} ${value === 1 ? 'rep' : 'reps'}`
const round = value => Math.round(value * 100) / 100

const heaviestSet = ({ sets }) => sets.toSorted((a, b) => b.weight - a.weight || b.reps - a.reps)[0]

// the formula (Epley) gets unreliable for longer sets
const MOST_REPS = 12
const oneRepMax = ({ weight, reps }) => {
  if (reps > MOST_REPS) return 0
  return reps === 1 ? weight : weight * (1 + reps / 30)
}

const totals = ({ sets }) => ({ distance: round(sum(sets, set => set.distance)), seconds: sum(sets, set => set.seconds) })
function averagePace({ sets }) {
  const both = totals({ sets: sets.filter(set => set.distance > 0 && set.seconds > 0) })
  return both.distance && both.seconds / both.distance
}

// What can be charted. of gives the number for one workout, 0 when it has none. smallest is the
// smallest useful step on the axis, and record describes the workout that did best
const weightMeasures = [
  {
    key: 'weight', label: 'Heaviest', recordLabel: 'Heaviest set', smallest: 1, format: value => weightText(value, 1),
    of: session => heaviestSet(session).weight,
    tie: session => heaviestSet(session).reps,
    record: session => `${heaviestSet(session).weight} ${units.weight} × ${heaviestSet(session).reps}`
  },
  {
    key: 'max', label: 'One-rep max', recordLabel: 'Best estimated one-rep max', smallest: 1, format: value => weightText(value),
    note: `Estimated from your best set of ${MOST_REPS} reps or fewer.`,
    of: ({ sets }) => Math.max(0, ...sets.map(oneRepMax))
  },
  {
    key: 'volume', label: 'Total lifted', recordLabel: 'Most lifted in one workout', smallest: 1, format: value => weightText(value),
    note: 'Weight times reps, added up over all sets.',
    of: ({ sets }) => sum(sets, set => set.weight * set.reps)
  }
]
const repMeasures = [
  {
    key: 'reps', label: 'Most reps', recordLabel: 'Most reps in one set', smallest: 1, format: reps,
    of: ({ sets }) => Math.max(...sets.map(set => set.reps))
  },
  {
    key: 'total', label: 'Total reps', recordLabel: 'Most reps in one workout', smallest: 1, format: reps,
    of: ({ sets }) => sum(sets, set => set.reps)
  }
]
const cardioMeasures = [
  {
    key: 'distance', label: 'Distance', recordLabel: 'Farthest', smallest: .1, format: value => `${round(value)} ${units.distance}`,
    of: session => totals(session).distance,
    record: session => cardioText(totals(session))
  },
  {
    key: 'time', label: 'Time', recordLabel: 'Longest', smallest: 5, isTime: true, format: timeText,
    of: session => totals(session).seconds
  },
  {
    key: 'pace', label: 'Pace', recordLabel: 'Fastest pace', smallest: 5, isTime: true, isLowerBetter: true,
    format: value => `${clock(value)} ${units.pace}`,
    note: 'Lower is faster.',
    of: averagePace,
    record: session => `${clock(averagePace(session))} ${units.pace} over ${totals(session).distance} ${units.distance}`
  }
]

// the workout that did best, the first one if several did equally well
export function bestSession(sessions, { of, tie = () => 0, isLowerBetter }) {
  const direction = isLowerBetter ? -1 : 1
  return sessions.filter(of).reduce((best, each) => {
    if (!best) return each
    const better = (of(each) - of(best)) * direction || tie(each) - tie(best)
    return better > 0 ? each : best
  }, null)
}

// Everything known about one exercise, or null when no set of it counts. A session is what was done of
// it in one workout, and sessions run from old to new
export function progressOf(workouts, name) {
  const all = newestFirst(workouts).toReversed().map(({ _id, date, title, exercises }) => {
    const same = exercises.filter(each => isSameExercise(each, { name }))
    return { id: _id, date, title, exercise: same[0], sets: same.flatMap(each => each.sets) }
  })
  const latest = all.findLast(each => each.sets.length)
  if (!latest) return null

  // it can have been logged as a lift before and as cardio now, which don't compare
  const isCardio = latest.sets.some(isCardioSet)
  const sessions = all
    .map(each => ({
      ...each,
      sets: each.sets
        .filter(set => isCardioSet(set) === isCardio)
        .map(set => isCardio ? { distance: set.distance || 0, seconds: set.seconds } : { weight: set.weight || 0, reps: set.reps || 0 })
        .filter(set => isCardio ? set.distance || set.seconds : set.reps)
    }))
    .filter(each => each.sets.length)
  if (!sessions.length) return null

  const isWeighted = sessions.some(each => each.sets.some(set => set.weight))
  const measures = (isCardio ? cardioMeasures : isWeighted ? weightMeasures : repMeasures)
    .filter(measure => sessions.some(measure.of))
  const records = measures.map(measure => {
    const session = bestSession(sessions, measure)
    return {
      label: measure.recordLabel,
      text: measure.record ? measure.record(session) : measure.format(measure.of(session)),
      session
    }
  })
  const { session } = records[0]
  return {
    name: latest.exercise.name,
    sessions,
    measures,
    records,
    // the set to draw a picture of
    top: topSet({ exercises: [{ name, equipment: kindOf(latest.exercise), sets: session.sets }] })
  }
}

// every exercise that has been done, the latest first
export const allProgress = workouts =>
  [...historyOf(workouts, []).values()].map(({ name }) => progressOf(workouts, name)).filter(Boolean)

export const sessionText = ({ sets }) => sets.map(shortSet).join(', ')

const timeSteps = [5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 28800]
const numberSteps = Array.from({ length: 8 }, (_, power) => [1, 2, 5].map(each => each * 10 ** (power - 1))).flat()
const MOST_STEPS = 4

// round numbers for an axis that includes the lowest and highest value
export function axisTicks(values, { smallest, isTime }) {
  const low = Math.min(...values)
  const high = Math.max(...values)
  const steps = (isTime ? timeSteps : numberSteps).filter(each => each >= smallest)
  const step = steps.find(each => round((high - low) / each) <= MOST_STEPS - 1) ?? steps.at(-1)
  let first = Math.floor(round(low / step))
  let last = Math.ceil(round(high / step))
  if (first === last) {
    first = Math.max(0, first - 1)
    last += 1
  }
  return Array.from({ length: last - first + 1 }, (_, index) => round((first + index) * step))
}
