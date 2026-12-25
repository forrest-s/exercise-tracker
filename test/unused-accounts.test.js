const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const { findUnusedAccounts } = require('../scripts/unused-accounts')

const model = name => mongoose.model(name)
let mongo
before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
})
after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

test('only accounts that left nothing behind are listed', async () => {
  const add = username => model('User').create({ username, password: 'test-password' })
  const other = new mongoose.Types.ObjectId()
  const uses = {
    workout: user => model('Workout').create({ user, title: 'Mine', date: '2022-03-01' }),
    exercise: user => model('Exercise').create({ user, name: 'Squat' }),
    template: user => model('Template').create({ user, name: 'Mine' }),
    question: user => model('Forum').create({ user, question: 'Why?' }),
    answer: user => model('question-comment').create({ user, comment: 'Because', questionId: other }),
    'question-like': user => model('Forum').create({ user: other, question: 'How?', likes: [user] }),
    'answer-like': user => model('question-comment').create({ user: other, comment: 'So', questionId: other, agree: [user] }),
    'workout-like': user => model('shared-workout').create({ sharedWorkout: other, likeWorkout: [user] })
  }
  for (const [name, use] of Object.entries(uses)) await use((await add(name))._id)
  const bot = await add('bot@example.com')

  const { total, unused } = await findUnusedAccounts()
  assert.equal(total, Object.keys(uses).length + 1)
  assert.deepEqual(unused, [{ id: String(bot._id), username: 'bot@example.com', joined: bot.memberSince, isAdmin: false }])
})
