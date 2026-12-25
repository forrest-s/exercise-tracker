// how well a name matches the words of a search: 0 when it starts with it, 1 when every word starts
// a word of the name, 2 when they are only somewhere in it, or -1
function rank(name, search, words) {
  const lower = name.toLowerCase()
  if (!words.every(word => lower.includes(word))) return -1
  if (lower.startsWith(search)) return 0
  const parts = lower.split(/[^\p{L}\p{N}]+/u)
  return words.every(word => parts.some(part => part.startsWith(word))) ? 1 : 2
}

// the exercises that match a search, the best matches first and otherwise in the same order
export function searchByName(exercises, text) {
  const search = text.trim().toLowerCase()
  if (!search) return exercises
  const words = search.split(/\s+/)
  return exercises
    .map(exercise => ({ exercise, rank: rank(exercise.name || '', search, words) }))
    .filter(each => each.rank >= 0)
    .toSorted((a, b) => a.rank - b.rank)
    .map(each => each.exercise)
}
