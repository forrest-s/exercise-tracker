// Lists the accounts that never saved or posted anything, such as the ones bots make. It changes nothing:
//   npm run unused-accounts
const Comment = require('../models/questionComment')
const Exercise = require('../models/exercise')
const Forum = require('../models/forum')
const Shared = require('../models/sharedWorkout')
const Template = require('../models/template')
const User = require('../models/user')
const Workout = require('../models/workout')
const { runOnDatabase } = require('./run')

// everywhere a user leaves something behind
const traces = [
  [Workout, 'user'], [Exercise, 'user'], [Template, 'user'], [Forum, 'user'], [Comment, 'user'],
  [Forum, 'likes'], [Comment, 'agree'], [Shared, 'likeWorkout']
]

async function findUnusedAccounts() {
  const active = new Set((await Promise.all(traces.map(([model, field]) => model.distinct(field)))).flat().map(String))
  const users = await User.find().select('username memberSince isAdmin').sort('_id').lean()
  const unused = users
    .filter(({ _id }) => !active.has(String(_id)))
    .map(({ _id, username, memberSince, isAdmin }) => ({
      id: String(_id),
      username,
      joined: memberSince ?? _id.getTimestamp(),
      isAdmin: Boolean(isAdmin)
    }))
  return { total: users.length, unused }
}

if (require.main === module) {
  runOnDatabase(async () => {
    const { total, unused } = await findUnusedAccounts()
    for (const { id, username, joined, isAdmin } of unused) {
      // usernames can hold characters that would control the terminal
      const name = String(username).replace(/\p{C}/gu, '?')
      console.log(`${joined.toISOString().slice(0, 16).replace('T', ' ')}  ${id}  ${name}${isAdmin ? '  (admin)' : ''}`)
    }
    console.log(`${unused.length} of ${total} accounts never saved or posted anything. Nothing was changed.`)
  }, { autoCreate: false, autoIndex: false })
}

module.exports = { findUnusedAccounts }
