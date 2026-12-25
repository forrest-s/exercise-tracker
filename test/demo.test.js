process.env.NODE_ENV = 'test'
process.env.SECRET = 'test-secret'

const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const app = require('../app')
const Workout = require('../models/workout')
const { addSampleData } = require('../scripts/sample-data')

const DAY = 24 * 60 * 60 * 1000
const password = 'test-password'
let mongo, server, base

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  })
  return { status: res.status, body: await res.json() }
}
const demo = () => call('POST', '/auth/demo')
const everything = async () => JSON.stringify(await Promise.all(
  Object.values(mongoose.models).map(model => model.find().sort('_id').lean())
))

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}`
})
after(async () => {
  server?.closeAllConnections()
  server?.close()
  await mongoose.disconnect()
  await mongo?.stop()
})

test('without the sample users there is no demo', async () => {
  assert.equal((await demo()).status, 404)
})

test('the demo shows everything and changes nothing', async () => {
  await addSampleData({ password })
  const { status, body: { token, user } } = await demo()
  assert.equal(status, 200)
  assert.equal(user.isDemo, true)
  assert.equal(user.password, undefined)

  const get = async path => (await call('GET', path, { token })).body
  const [workout] = await get('/api/workout')
  const [template] = await get('/api/template')
  const [question] = await get('/api/forum')
  const [shared] = await get('/api/workout/shared')
  const [comment] = await get('/api/comment')

  const start = await everything()
  const id = workout._id
  const newWorkout = { title: 'X', date: '2026-01-02', duration: 1, exercises: [] }
  for (const [method, path, body] of [
    ['POST', '/api/workout', newWorkout], ['PUT', `/api/workout/${id}`, newWorkout], ['DELETE', `/api/workout/${id}`],
    ['POST', '/api/workout/shared', { sharedWorkout: id }], ['DELETE', `/api/workout/${id}/shared`],
    ['PUT', `/api/workout/shared/${shared._id}`], ['POST', '/api/exercise', { name: 'X' }],
    ['POST', '/api/template', { name: 'X', exercises: [{ name: 'X', equipment: 'barbell' }] }], ['DELETE', `/api/template/${template._id}`],
    ['POST', '/api/forum', { question: 'X' }], ['POST', `/api/forum/${question._id}`, { comment: 'X' }],
    ['PUT', `/api/forum/${question._id}/like`], ['PUT', `/api/forum/${question._id}/comments/${comment._id}`],
    ['DELETE', `/api/forum/${question._id}`], ['DELETE', `/api/comment/${comment._id}`]
  ]) {
    const res = await call(method, path, { token, body })
    assert.equal(res.status, 403, `${method} ${path}`)
    assert.match(res.body.errMsg, /demo/)
  }
  assert.equal(await everything(), start)
})

test('a normal login can still save', async () => {
  const { body: { token } } = await call('POST', '/auth/login', { body: { username: 'tomasg', password } })
  assert.equal((await call('POST', '/api/forum', { token, body: { question: 'Really?' } })).status, 200)
})

test('the demo keeps the sample workouts recent, and leaves other people’s alone', async () => {
  const other = await Workout.create({ user: new mongoose.Types.ObjectId(), title: 'Mine', date: '2022-03-01' })
  const samples = () => Workout.find({ title: { $ne: 'Mine' } }).sort('_id').lean()
  const days = async () => (await samples()).map(each => each.date.getTime() / DAY)
  await demo()
  const recent = await days()
  assert.equal((await Workout.findOne({ username: 'mayalifts' }).sort('-date')).date.getTime() / DAY, Math.floor(Date.now() / DAY) - 1)

  for (const amount of [-40, 3]) {
    await Workout.updateMany({ title: { $ne: 'Mine' } }, [{ $set: { date: { $dateAdd: { startDate: '$date', unit: 'day', amount } } } }], { updatePipeline: true })
    // many visitors at the same time
    await Promise.all(Array.from({ length: 5 }, demo))
    assert.deepEqual(await days(), recent)
  }
  assert.equal((await Workout.findById(other._id)).date.toISOString(), other.date.toISOString())
})
