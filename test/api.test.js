process.env.NODE_ENV = 'test'
process.env.SECRET = 'test-secret'

const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const app = require('../app')
const User = require('../models/user')
const Workout = require('../models/workout')
const Shared = require('../models/sharedWorkout')
const Comment = require('../models/questionComment')
const CatalogExercise = require('../models/catalogExercise')

const PASSWORD = 'correct horse'
let mongo, server, base, ann, bob

async function call(method, path, { token, body, address } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...(address && { 'CF-Connecting-IP': address }) },
    body: body && JSON.stringify(body)
  })
  return { status: res.status, body: await res.json() }
}

// each from its own address, because new accounts are limited per address
let signups = 0
async function signup(username) {
  const res = await call('POST', '/auth/signup', { address: `10.0.0.${++signups}`, body: { username, password: PASSWORD } })
  assert.equal(res.status, 201)
  return { token: res.body.token, id: res.body.user._id }
}

async function newWorkout({ token }) {
  const exercise = await call('POST', '/api/exercise', {
    token, body: { name: 'Squat', category: { title: 'legs', id: 9 }, sets: [{ reps: 5, setNum: 1, weight: 100 }] }
  })
  const workout = await call('POST', '/api/workout', {
    token, body: { title: 'Leg day', date: '2026-01-02', duration: 30, exercises: [exercise.body._id] }
  })
  assert.equal(workout.status, 200)
  return { id: workout.body._id, exerciseId: exercise.body._id }
}

const share = ({ token }, id) => call('POST', '/api/workout/shared', { token, body: { sharedWorkout: id } })

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await User.init()
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}`
  ann = await signup('ann')
  bob = await signup('bob')
})

after(async () => {
  server?.closeAllConnections()
  server?.close()
  await mongoose.disconnect()
  await mongo?.stop()
})

test('login works, is case-insensitive, and never returns the password', async () => {
  const res = await call('POST', '/auth/login', { body: { username: 'ANN', password: PASSWORD } })
  assert.equal(res.status, 200)
  assert.equal(res.body.user.password, undefined)
  const { exp, iat } = jwt.decode(res.body.token)
  assert.equal(exp - iat, 7 * 24 * 60 * 60)
})

test('signup ignores isAdmin and rejects bad input', async () => {
  const res = await call('POST', '/auth/signup', { body: { username: 'eve', password: PASSWORD, isAdmin: true } })
  assert.equal(res.body.user.isAdmin, false)
  const signupStatus = async body => (await call('POST', '/auth/signup', { body })).status
  assert.equal(await signupStatus({ username: 'short', password: '1234567' }), 400)
  assert.equal(await signupStatus({}), 400)
  assert.equal(await signupStatus(undefined), 400)
  assert.equal(await signupStatus({ username: { $ne: null }, password: PASSWORD }), 400)
  assert.equal(await signupStatus({ username: 'Ann', password: PASSWORD }), 403)
})

test('an address can only make 5 accounts, and failed signups don\'t count', async () => {
  const attempt = async (username, address, password = PASSWORD) =>
    (await call('POST', '/auth/signup', { address, body: { username, password } })).status
  for (let i = 0; i < 6; i++) assert.equal(await attempt('ann', '192.0.2.1'), 403)
  for (let i = 0; i < 5; i++) assert.equal(await attempt(`crowd${i}`, '192.0.2.1'), 201)
  assert.equal(await attempt('crowd5', '192.0.2.1'), 429)
  assert.equal(await attempt('crowd5', '192.0.2.2'), 201)
})

test('a signup with the hidden field filled in is refused', async () => {
  const body = { username: 'robot', password: PASSWORD }
  assert.equal((await call('POST', '/auth/signup', { address: '192.0.2.3', body: { ...body, referral: 'x' } })).status, 400)
  assert.equal(await User.exists({ username: 'robot' }), null)
  assert.equal((await call('POST', '/auth/signup', { address: '192.0.2.3', body: { ...body, referral: '' } })).status, 201)
})

test('login is blocked after 10 failures for that user only', async () => {
  const attempt = (username, password) => call('POST', '/auth/login', { body: { username, password } })
  await signup('target')
  for (let i = 0; i < 10; i++) assert.equal((await attempt('target', 'wrong')).status, 403)
  assert.equal((await attempt('target', PASSWORD)).status, 429)
  assert.equal((await attempt('bob', PASSWORD)).status, 200)
})

test('missing, forged and old tokens are rejected', async () => {
  const week = 7 * 24 * 60 * 60
  const now = Math.floor(Date.now() / 1000)
  const forged = jwt.sign({ _id: ann.id }, 'local deployment phrase')
  // tokens issued before this version have no exp
  const old = jwt.sign({ _id: ann.id, iat: now - week - 60 }, process.env.SECRET)
  const recent = jwt.sign({ _id: ann.id, iat: now - 60 }, process.env.SECRET)
  assert.equal((await call('GET', '/api/workout')).status, 401)
  assert.equal((await call('GET', '/api/workout', { token: forged })).status, 401)
  assert.equal((await call('GET', '/api/workout', { token: old })).status, 401)
  assert.equal((await call('GET', '/api/workout', { token: recent })).status, 200)
})

test('unsharing never deletes the workout', async () => {
  const { id } = await newWorkout(ann)
  assert.equal((await share(ann, id)).status, 200)
  // what the old client sent when it had no share id
  assert.equal((await call('DELETE', `/api/workout/${id}/`, ann)).status, 404)
  assert.ok(await Workout.exists({ _id: id }))

  const res = await call('DELETE', `/api/workout/${id}/shared`, ann)
  assert.equal(res.status, 200)
  assert.equal(res.body.shared.isShared, false)
  assert.equal(await Shared.exists({ sharedWorkout: id }), null)
  assert.equal((await share(ann, id)).status, 200)
})

test("users cannot change each other's workouts", async () => {
  const { id } = await newWorkout(ann)
  assert.equal((await share(bob, id)).status, 403)
  await share(ann, id)
  assert.equal((await call('DELETE', `/api/workout/${id}/shared`, bob)).status, 403)
  assert.equal((await call('DELETE', `/api/workout/${id}`, bob)).status, 403)
  assert.ok(await Workout.exists({ _id: id, 'shared.isShared': true }))
})

test('private workouts and exercises are only visible to their owner', async () => {
  const { id, exerciseId } = await newWorkout(ann)
  const sees = async () => (await call('GET', '/api/workout/shared', bob)).body
    .some(each => each.sharedWorkout.exercises.some(exercise => exercise._id === exerciseId))
  assert.equal((await call('GET', `/api/workout/${id}`, bob)).status, 404)
  assert.equal(await sees(), false)
  const mine = await call('GET', `/api/workout/${id}`, ann)
  assert.equal(mine.body.exercises[0].name, 'Squat')

  const stolen = { title: 'x', date: '2026-01-02', duration: 1, exercises: [exerciseId] }
  assert.equal((await call('POST', '/api/workout', { ...bob, body: stolen })).status, 400)

  await share(ann, id)
  assert.equal((await call('GET', `/api/workout/${id}`, bob)).status, 200)
  assert.equal(await sees(), true)
})

test('workout lists include their exercises, and skip share records without a workout', async () => {
  const { id } = await newWorkout(ann)
  const mine = (await call('GET', '/api/workout', ann)).body.find(each => each._id === id)
  assert.equal(mine.exercises[0].name, 'Squat')

  await share(ann, id)
  const orphan = await Shared.create({ sharedWorkout: new mongoose.Types.ObjectId() })
  const shared = (await call('GET', '/api/workout/shared', bob)).body
  assert.equal(shared.find(each => each.sharedWorkout._id === id).sharedWorkout.exercises[0].name, 'Squat')
  assert.ok(!shared.some(each => each._id === String(orphan._id)))
})

test('a workout can be saved together with new exercises', async () => {
  const { exerciseId } = await newWorkout(ann)
  const pullUps = { name: 'Pull-ups', equipment: 'bodyweight', sets: [{ setNum: 1, reps: 8, weight: 0 }] }
  const press = { name: 'Bench press', equipment: 'barbell', sets: [{ setNum: 1, reps: 5, weight: 155 }] }
  const body = { title: 'Mixed', date: '2026-01-03', duration: 40, exercises: [pullUps, exerciseId, press] }
  const saved = await call('POST', '/api/workout', { ...ann, body })
  assert.equal(saved.status, 200)
  const { exercises } = (await call('GET', `/api/workout/${saved.body._id}`, ann)).body
  assert.deepEqual(exercises.map(each => each.name), ['Pull-ups', 'Squat', 'Bench press'])
  assert.equal(exercises[2].equipment, 'barbell')
  assert.equal(exercises[2].user, ann.id)

  const count = async () => (await call('GET', '/api/exercise', ann)).body.length
  const before = await count()
  const bad = { ...body, exercises: [pullUps, { ...press, equipment: 'spaceship' }] }
  assert.equal((await call('POST', '/api/workout', { ...ann, body: bad })).status, 400)
  assert.equal(await count(), before)
})

test('cardio is saved with miles and seconds', async () => {
  const save = (equipment, ...sets) => call('POST', '/api/workout', {
    ...ann, body: { title: 'Run', date: '2026-01-04', duration: 30, exercises: [{ name: 'Run', equipment, sets }] }
  })
  const saved = await save('cardio', { setNum: 1, miles: 3.1, seconds: 1728 }, { setNum: 2, seconds: 60 })
  assert.equal(saved.status, 200)
  const [{ sets }] = (await call('GET', `/api/workout/${saved.body._id}`, ann)).body.exercises
  assert.deepEqual(sets.map(({ miles, seconds, reps }) => [miles, seconds, reps]), [[3.1, 1728, undefined], [undefined, 60, undefined]])

  assert.equal((await save('cardio', { setNum: 1, reps: 5, weight: 0 })).status, 400)
  assert.equal((await save('barbell', { setNum: 1, seconds: 60 })).status, 400)
  assert.equal((await save('cardio', { setNum: 1, seconds: -5 })).status, 400)
})

test('editing a workout replaces its exercises, and keeps those another workout uses', async () => {
  const { id, exerciseId } = await newWorkout(ann)
  await share(ann, id)
  const press = { name: 'Bench press', equipment: 'barbell', sets: [{ setNum: 1, reps: 5, weight: 155 }] }
  const body = { title: 'Push day', date: '2026-01-05', duration: 45, exercises: [press] }
  const other = await call('POST', '/api/workout', { ...ann, body: { ...body, exercises: [exerciseId] } })
  const get = async workoutId => (await call('GET', `/api/workout/${workoutId}`, ann)).body

  assert.equal((await call('PUT', `/api/workout/${id}`, { ...bob, body })).status, 403)
  assert.equal((await call('PUT', `/api/workout/${id}`, { ...ann, body: { ...body, title: '' } })).status, 400)
  assert.equal((await get(id)).title, 'Leg day')

  assert.equal((await call('PUT', `/api/workout/${id}`, { ...ann, body })).status, 200)
  const edited = await get(id)
  assert.deepEqual([edited.title, edited.duration, edited.exercises.map(each => each.name)], ['Push day', 45, ['Bench press']])
  assert.equal(edited.shared.isShared, true)
  // the other workout still has its squat
  assert.deepEqual((await get(other.body._id)).exercises.map(each => each.name), ['Squat'])

  // an exercise no other workout uses is deleted
  const replaced = edited.exercises[0]._id
  await call('PUT', `/api/workout/${id}`, { ...ann, body })
  const saved = (await call('GET', '/api/exercise', ann)).body.map(each => each._id)
  assert.ok(!saved.includes(replaced) && saved.includes(exerciseId))
})

test('model references all point at a registered model', () => {
  for (const file of require('node:fs').readdirSync(`${__dirname}/../models`)) require(`../models/${file}`)
  for (const model of Object.values(mongoose.models)) {
    model.schema.eachPath((path, type) => {
      const ref = type.options.ref || type.embeddedSchemaType?.options.ref
      if (ref) assert.ok(mongoose.models[ref], `${model.modelName}.${path} -> ${ref}`)
    })
  }
})

test('deleting a shared workout deletes its shared record', async () => {
  const { id } = await newWorkout(ann)
  await share(ann, id)
  assert.equal((await call('DELETE', `/api/workout/${id}`, ann)).status, 200)
  assert.equal(await Shared.exists({ sharedWorkout: id }), null)
})

test('liking a shared workout toggles', async () => {
  const { id } = await newWorkout(ann)
  const { shared } = (await share(ann, id)).body
  const like = () => call('PUT', `/api/workout/shared/${shared.sharedId[0]}`, bob)
  assert.deepEqual((await like()).body.likeWorkout, [bob.id])
  assert.deepEqual((await like()).body.likeWorkout, [])
})

test('questions and comments: only the author can delete, and comments go with the question', async () => {
  const question = (await call('POST', '/api/forum', { ...ann, body: { question: 'How?', likes: [bob.id] } })).body
  assert.deepEqual(question.likes, [])
  const comment = () => call('POST', `/api/forum/${question._id}`, { ...bob, body: { comment: 'Like this' } })
  const first = (await comment()).body
  await comment()

  assert.deepEqual((await call('PUT', `/api/forum/${question._id}/like`, bob)).body.likes, [bob.id])
  assert.deepEqual((await call('PUT', `/api/forum/${question._id}/comments/${first._id}`, ann)).body.agree, [ann.id])

  assert.equal((await call('DELETE', `/api/comment/${first._id}`, ann)).status, 403)
  assert.equal((await call('DELETE', `/api/comment/${first._id}`, bob)).status, 200)
  assert.equal((await call('GET', `/api/forum/${question._id}`, ann)).body.comments.length, 1)

  assert.equal((await call('DELETE', `/api/forum/${question._id}`, bob)).status, 403)
  assert.equal((await call('DELETE', `/api/forum/${question._id}`, ann)).status, 200)
  assert.equal(await Comment.countDocuments({ questionId: question._id }), 0)
})

test('invalid fields are rejected with a message', async () => {
  const status = async (path, body) => {
    const res = await call('POST', path, { ...ann, body })
    assert.ok(res.body.errMsg)
    return res.status
  }
  const workout = { title: 'x', date: '2026-01-02', duration: 1, exercises: [] }
  assert.equal(await status('/api/workout', { ...workout, title: ' ' }), 400)
  assert.equal(await status('/api/workout', { ...workout, date: 'soon' }), 400)
  assert.equal(await status('/api/workout', { ...workout, duration: -5 }), 400)
  assert.equal(await status('/api/workout', { ...workout, exercises: 'abc' }), 400)
  assert.equal(await status('/api/workout/shared', { sharedWorkout: { $ne: null } }), 400)
  assert.equal(await status('/api/exercise', { name: 'x', sets: [{ reps: 'many', setNum: 1, weight: 0 }] }), 400)
  assert.equal(await status('/api/forum', { question: '' }), 400)
  assert.equal(await status('/api/forum'), 400)
})

test('ids that are missing or malformed return an error instead of crashing', async () => {
  const missing = String(new mongoose.Types.ObjectId())
  const requests = [
    ['DELETE', '/api/comment/ID'], ['DELETE', '/api/forum/ID'], ['DELETE', '/api/workout/ID'],
    ['DELETE', '/api/workout/ID/shared'], ['PUT', '/api/workout/shared/ID'], ['PUT', '/api/forum/ID/like'],
    ['PUT', '/api/forum/ID/comments/ID'], ['GET', '/api/workout/ID'], ['GET', '/api/forum/ID']
  ]
  for (const [method, path] of requests) {
    assert.equal((await call(method, path.replaceAll('ID', missing), ann)).status, 404, `${method} ${path}`)
    assert.equal((await call(method, path.replaceAll('ID', 'nope'), ann)).status, 400, `${method} ${path}`)
  }
  assert.equal((await call('POST', '/api/workout/shared', { ...ann, body: { sharedWorkout: missing } })).status, 404)
  assert.equal((await call('POST', `/api/forum/${missing}`, { ...ann, body: { comment: 'hi' } })).status, 404)
  assert.equal((await call('GET', '/api/nothing', ann)).status, 404)
})

test('templates belong to one user', async () => {
  const body = { name: 'Push', exercises: [{ name: 'Bench Press', equipment: 'barbell', category: { title: 'chest', id: 11 } }] }
  const made = await call('POST', '/api/template', { ...ann, body })
  assert.equal(made.status, 201)
  assert.deepEqual(made.body.exercises, body.exercises)
  const path = `/api/template/${made.body._id}`
  const changed = { name: 'Push day', exercises: [{ name: 'Dip', equipment: 'bodyweight' }, ...body.exercises] }

  assert.deepEqual((await call('GET', '/api/template', bob)).body, [])
  assert.equal((await call('PUT', path, { ...bob, body: changed })).status, 404)
  assert.equal((await call('DELETE', path, bob)).status, 404)
  assert.equal((await call('GET', '/api/template')).status, 401)

  assert.equal((await call('PUT', path, { ...ann, body: changed })).status, 200)
  const [template] = (await call('GET', '/api/template', ann)).body
  assert.deepEqual([template.name, template.exercises.map(each => each.name)], ['Push day', ['Dip', 'Bench Press']])

  assert.equal((await call('POST', '/api/template', { ...ann, body: { ...body, exercises: [] } })).status, 400)
  assert.equal((await call('POST', '/api/template', { ...ann, body: { ...body, exercises: [{ name: 'Dip' }] } })).status, 400)
  assert.equal((await call('PUT', '/api/template/nope', { ...ann, body })).status, 400)
  assert.equal((await call('DELETE', path, ann)).status, 200)
  assert.deepEqual((await call('GET', '/api/template', ann)).body, [])
})

test('the exercise list needs a login and is sorted by name', async () => {
  const category = { title: 'back', id: 12 }
  await CatalogExercise.create([
    { id: 'b', name: 'Row', category, equipment: 'barbell' },
    { id: 'a', name: 'deadlift', category, equipment: 'barbell' }
  ])
  assert.equal((await call('GET', '/api/catalog')).status, 401)
  const { status, body } = await call('GET', '/api/catalog', ann)
  assert.equal(status, 200)
  assert.deepEqual(body, [
    { id: 'a', name: 'deadlift', category, equipment: 'barbell' },
    { id: 'b', name: 'Row', category, equipment: 'barbell' }
  ])
})
