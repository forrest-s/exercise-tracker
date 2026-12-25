const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const { addSampleData, removeSampleData } = require('../scripts/sample-data')
const { parse, signupBody, workoutBody, templateBody, questionBody, commentBody } = require('../lib/validation')

const model = name => mongoose.model(name)
const names = ['User', 'Exercise', 'Workout', 'shared-workout', 'Template', 'Forum', 'question-comment']
const everything = async () => JSON.stringify(await Promise.all(names.map(name => model(name).find().sort('_id').lean())))
const password = 'test-password'
let mongo

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await Promise.all(names.map(name => model(name).init()))
})
after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

test('sample data follows the same rules as data from the app', async () => {
  await addSampleData({ password })
  const plain = value => JSON.parse(JSON.stringify(value))
  for (const user of await model('User').find()) {
    parse(signupBody, { username: user.username, password })
    assert.ok(await user.checkPassword(password))
    assert.equal(user.isAdmin, false)
  }
  for (const workout of plain(await model('Workout').find().populate('exercises'))) {
    parse(workoutBody, { ...workout, date: workout.date.slice(0, 10) })
    assert.ok(workout.exercises.length)
    const seconds = workout.exercises.flatMap(each => each.sets).reduce((total, set) => total + (set.seconds ?? 0), 0)
    assert.ok(workout.duration * 60 > seconds)
    assert.ok(new Date(workout.date) < new Date())
  }
  for (const template of plain(await model('Template').find())) parse(templateBody, template)
  for (const question of await model('Forum').find()) {
    parse(questionBody, plain(question))
    assert.equal(await model('question-comment').countDocuments({ questionId: question._id }), question.comments.length)
  }
  for (const comment of await model('question-comment').find()) {
    parse(commentBody, plain(comment))
    assert.ok(comment.date < new Date())
  }
  await assert.rejects(addSampleData({ password }), /already there/)
  await removeSampleData()
})

test('removing sample data leaves everything else as it was', async () => {
  const user = await model('User').create({ username: 'real', password })
  const own = { user: user._id, username: 'real' }
  const exercise = await model('Exercise').create({ name: 'Squat', sets: [], user: user._id })
  const workout = await model('Workout').create({ ...own, title: 'Mine', date: '2022-03-01', exercises: [exercise._id] })
  const shared = await model('shared-workout').create({ sharedWorkout: workout._id })
  await model('Template').create({ user: user._id, name: 'Mine', exercises: [] })
  const question = await model('Forum').create({ ...own, question: 'Mine?' })
  const before = await everything()

  await addSampleData({ password })
  const sample = await model('User').findOne({ username: 'mayalifts' })
  const by = { user: sample._id, username: sample.username }
  // a sample user joins in on real posts, and a real user on a sample question
  const comment = await model('question-comment').create({ ...by, comment: 'Hi', questionId: question._id })
  await model('Forum').updateOne({ _id: question._id }, { $push: { comments: comment._id, likes: sample._id } })
  await model('shared-workout').updateOne({ _id: shared._id }, { $push: { likeWorkout: sample._id } })
  const sampleQuestion = await model('Forum').findOne({ user: sample._id })
  await model('question-comment').create({ ...own, comment: 'Hello', questionId: sampleQuestion._id })

  await removeSampleData()
  assert.equal(await everything(), before)
})

test('a sample username that is taken stops everything', async () => {
  const user = await model('User').create({ username: 'tomasg', password })
  const before = await everything()
  await assert.rejects(addSampleData({ password }), /tomasg/)
  await removeSampleData()
  assert.equal(await everything(), before)
  await user.deleteOne()
})
