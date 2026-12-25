const User = require('../models/user')
const Workout = require('../models/workout')
const { sampleId } = require('../client/src/samples.js')
const { people } = require('../scripts/sample-content')
const { signToken } = require('./auth')
const { httpError } = require('./http')

const DAY = 24 * 60 * 60 * 1000
const demoId = sampleId(0)
const sampleIds = people.map((person, index) => sampleId(index))

// moves the workouts of the sample users in time, so the latest one of the demo user was yesterday
async function moveDates() {
  const latest = await Workout.findOne({ user: demoId }).sort('-date').select('date').lean()
  if (!latest) return
  const yesterday = Math.floor(Date.now() / DAY) - 1
  const days = yesterday - Math.floor(latest.date.getTime() / DAY)
  if (!days) return
  const moved = field => ({ $dateAdd: { startDate: `$${field}`, unit: 'day', amount: days } })
  await Workout.updateMany(
    { user: { $in: sampleIds } },
    [{ $set: { date: moved('date'), createdOn: moved('createdOn') } }],
    { updatePipeline: true, timestamps: false }
  )
}

// one at a time, because two at once would move the dates twice
let moving = Promise.resolve()
const keepRecent = () => {
  const move = moving.then(moveDates)
  moving = move.catch(() => {})
  return move
}

// a login as the first sample user that can look at everything and change nothing
async function demoLogin() {
  const user = await User.findById(demoId)
  if (!user) throw httpError(404, 'The demo isn’t available right now. You can create an account instead.')
  // old dates are no reason to refuse the login
  await keepRecent().catch(err => console.error('Could not move the dates of the demo:', err))
  return { token: signToken(user, { isDemo: true }), user: { ...user.withoutPassword(), isDemo: true } }
}

function demoIsReadOnly(req, res, next) {
  if (req.auth.isDemo && !['GET', 'HEAD'].includes(req.method)) {
    throw httpError(403, 'Nothing is saved in the demo. Create an account to keep your own workouts.')
  }
  next()
}

module.exports = { demoLogin, demoIsReadOnly }
