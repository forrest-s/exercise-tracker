const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const CatalogExercise = require('../models/catalogExercise')
const { importExercises } = require('../scripts/import-exercises')

let mongo
before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
})
after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

const wger = (uuid, name, ...equipment) =>
  ({ uuid, equipment: equipment.map(id => ({ id })), translations: [{ language: 1, name: 'Deutsch' }, { language: 2, name }] })
// answers like wger, with one exercise in each category that isn't given
const answer = lists => async url => {
  const category = new URL(url).searchParams.get('category')
  return { next: null, results: lists[category] ?? [wger(`only-${category}`, `Exercise ${category}`)] }
}
const list = async () => (await CatalogExercise.find().sort('name').lean()).map(({ _id, ...each }) => each)
const find = async id => (await list()).find(each => each.id === id)

test('the import fills the list and keeps it up to date', async () => {
  const pages = answer({ 11: [wger('bench', ' Bench  Press ', 1), { uuid: 'x', equipment: [], translations: [{ language: 1, name: 'Nur Deutsch' }] }] })
  const more = { next: null, results: [wger('fly', 'Cable Fly')] }
  const first = await importExercises(async url => {
    if (url === 'page 2') return more
    const page = await pages(url)
    return url.includes('category=11&') ? { ...page, next: 'page 2' } : page
  })
  assert.deepEqual(first, { added: 9, changed: 0, removed: 0, total: 9 })
  assert.deepEqual(await find('bench'), { id: 'bench', name: 'Bench Press', category: { title: 'chest', id: 11 }, equipment: 'barbell' })
  assert.equal((await find('fly')).equipment, 'machine')
  assert.equal((await find('only-15')).equipment, 'cardio')

  // two without an id, as if added by hand
  for (const name of ['Mine', 'Mine too']) {
    await CatalogExercise.create({ name, category: { title: 'legs', id: 9 }, equipment: 'barbell' })
  }
  const second = await importExercises(answer({ 11: [wger('bench', 'Barbell Bench Press', 1)] }))
  assert.deepEqual(second, { added: 0, changed: 1, removed: 1, total: 10 })
  assert.equal((await find('bench')).name, 'Barbell Bench Press')
  assert.equal(await find('fly'), undefined)
  assert.ok((await list()).some(each => each.name === 'Mine too'))
})

test('a failed or incomplete download changes nothing', async () => {
  const start = await list()
  const good = answer({})
  await assert.rejects(importExercises(async url => {
    if (url.includes('category=15&')) throw new Error('offline')
    return good(url)
  }), /offline/)
  await assert.rejects(importExercises(answer({ 9: [] })), /no legs exercises/)
  assert.deepEqual(await list(), start)

  await CatalogExercise.insertMany(Array.from({ length: 30 }, (_, index) => (
    { id: `extra-${index}`, name: 'Extra', category: { title: 'legs', id: 9 }, equipment: 'barbell' }
  )))
  await assert.rejects(importExercises(good), /Nothing was changed/)
  assert.equal(await CatalogExercise.countDocuments(), start.length + 30)
})
