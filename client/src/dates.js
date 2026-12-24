const pad = number => String(number).padStart(2, '0')

// workout dates are plain days (2026-12-24), so they are never converted between time zones
export const toDay = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const fromDay = day => new Date(`${day}T00:00`)

export const weekday = day => fromDay(day).toLocaleDateString('en-US', { weekday: 'short' })
const monthDay = day => fromDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const isThisYear = day => day.slice(0, 4) === toDay(new Date()).slice(0, 4)
export const shortDay = day => isThisYear(day) ? monthDay(day) : `${monthDay(day)}, ${day.slice(0, 4)}`
// a day on two short lines: Thu, Dec 24 or Mar 1, 2022
export const dayLines = day => isThisYear(day) ? [weekday(day), monthDay(day)] : [monthDay(day), day.slice(0, 4)]
export const longDay = day =>
  fromDay(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })

// the Monday of the day's week
export function weekStart(day, weeksBack = 0) {
  const date = fromDay(day)
  date.setDate(date.getDate() - (date.getDay() + 6) % 7 - weeksBack * 7)
  return toDay(date)
}

// which heading a workout goes under in the list
export function periodOf(day, today) {
  if (day >= weekStart(today, -1)) return 'Coming up'
  if (day >= weekStart(today)) return 'This week'
  if (day >= weekStart(today, 1)) return 'Last week'
  return fromDay(day).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
