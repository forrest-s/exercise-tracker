// Fills the list of exercises to pick from with the English ones from wger.de, or brings it up to date:
//   npm run import-exercises
// The data is under Creative Commons licenses, which is why the settings page credits wger.
const net = require('net')
const CatalogExercise = require('../models/catalogExercise')
const { kindOf } = require('../client/src/lifts.js')
const { runOnDatabase } = require('./run')

// node gives up on an address after 250 ms, which is too short for a server far away
net.setDefaultAutoSelectFamilyAttemptTimeout(10_000)

const ENGLISH = 2
const categoryIds = { abs: 10, arms: 8, back: 12, calves: 14, chest: 11, legs: 9, shoulders: 13, cardio: 15 }
// the wger ids of the equipment the app has a picture for
const kindsByEquipment = [[10, 'kettlebell'], [3, 'dumbbell'], [1, 'barbell'], [12, 'machine']]

function equipmentOf(name, equipment) {
  const found = kindsByEquipment.find(([id]) => equipment.some(each => each.id === id))
  // a quarter of the exercises don't say what they use, so those are matched by name
  return found?.[1] ?? kindOf({ name, equipment: equipment.length ? 'bodyweight' : undefined, sets: [] })
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`wger.de answered with status ${response.status}`)
  return response.json()
}

async function downloadCategory([title, id], get) {
  const exercises = []
  let url = `https://wger.de/api/v2/exerciseinfo/?category=${id}&limit=300`
  while (url) {
    const { results, next } = await get(url)
    for (const { uuid, equipment, translations } of results) {
      const name = translations.find(each => each.language === ENGLISH)?.name.trim().replace(/\s+/g, ' ')
      if (!uuid || !name) continue
      exercises.push({
        id: uuid,
        name,
        category: { title, id },
        equipment: title === 'cardio' ? 'cardio' : equipmentOf(name, equipment)
      })
    }
    url = next
  }
  if (!exercises.length) throw new Error(`wger.de has no ${title} exercises`)
  return exercises
}

// nothing is saved unless the whole list was downloaded
async function importExercises(get = getJson) {
  const lists = await Promise.all(Object.entries(categoryIds).map(category => downloadCategory(category, get)))
  const exercises = lists.flat()
  const imported = await CatalogExercise.countDocuments({ id: { $exists: true } })
  if (exercises.length < imported / 2) {
    throw new Error(`Nothing was changed: wger.de sent ${exercises.length} exercises, and the list has ${imported}`)
  }

  await CatalogExercise.init()
  const { upsertedCount, modifiedCount } = await CatalogExercise.bulkWrite(exercises.map(exercise => ({
    updateOne: { filter: { id: exercise.id }, update: { $set: exercise }, upsert: true }
  })))
  // the ones wger removed. Exercises without an id were added by hand
  const { deletedCount } = await CatalogExercise.deleteMany({ id: { $exists: true, $nin: exercises.map(each => each.id) } })
  return { added: upsertedCount, changed: modifiedCount, removed: deletedCount, total: await CatalogExercise.countDocuments() }
}

if (require.main === module) {
  runOnDatabase(async () => {
    const { added, changed, removed, total } = await importExercises()
    console.log(`Added ${added}, changed ${changed} and removed ${removed}. The list has ${total} exercises`)
  })
}

module.exports = { importExercises }
