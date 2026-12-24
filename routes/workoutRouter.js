const express = require('express')
// strict: DELETE /:workoutId must not match a trailing slash. An unshare request with an
// empty share id looks like /:workoutId/ and would otherwise delete the workout.
const workoutRouter = express.Router({ strict: true })
const Exercise = require('../models/exercise')
const Workout = require('../models/workout')
const Shared = require('../models/sharedWorkout')
const { httpError, findOr404, requireOwner, toggleUser } = require('../lib/http')
const { parse, workoutBody, shareBody } = require('../lib/validation')

// get all of the user's workouts with their exercises
workoutRouter.get('/', async (req, res) => {
  return res.status(200).send(await Workout.find({ user: req.auth._id }).populate('exercises'))
})
// get all shared workouts, each with its workout and exercises
workoutRouter.get('/shared', async (req, res) => {
  const shared = await Shared.find().populate({
    path: 'sharedWorkout',
    match: { 'shared.isShared': true },
    populate: { path: 'exercises' }
  })
  // older data has records whose workout was deleted
  return res.status(200).send(shared.filter(each => each.sharedWorkout))
})
// like/unlike shared workout
workoutRouter.put('/shared/:sharedId', async (req, res) => {
  const shared = await findOr404(Shared, req.params.sharedId, 'Shared workout')
  return res.status(200).send(await toggleUser(Shared, shared, 'likeWorkout', req.auth._id))
})
// get a specific workout with its exercises. Private workouts are only visible to their owner
workoutRouter.get('/:workoutId', async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  if (String(workout.user) !== req.auth._id && !workout.shared.isShared) {
    throw httpError(404, 'Workout not found')
  }
  return res.status(200).send(await workout.populate('exercises'))
})
// share a workout
workoutRouter.post('/shared', async (req, res) => {
  const workout = await findOr404(Workout, parse(shareBody, req.body).sharedWorkout, 'Workout')
  requireOwner(workout, req)
  if (workout.shared.isShared) throw httpError(403, 'workout has already been shared')
  const shared = await Shared.create({ sharedWorkout: workout._id })
  const updatedWorkout = await Workout.findByIdAndUpdate(
    workout._id,
    { $set: { 'shared.isShared': true, 'shared.sharedId': [shared._id] } },
    { returnDocument: 'after' }
  )
  return res.status(200).send(updatedWorkout)
})
// make a workout private again
workoutRouter.delete('/:workoutId/shared', async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  requireOwner(workout, req)
  await Shared.deleteMany({ sharedWorkout: workout._id })
  const updatedWorkout = await Workout.findByIdAndUpdate(
    workout._id,
    { $set: { 'shared.isShared': false, 'shared.sharedId': [] } },
    { returnDocument: 'after' }
  )
  return res.status(200).send(updatedWorkout)
})
// saves the new exercises in a list of ids and new exercises. Returns the ids of the whole list, and of the
// added ones so they can be deleted if the workout can't be saved
async function saveExercises(exercises, userId) {
  // sharing a workout shows its exercises, so they have to belong to the user
  const ids = exercises.filter(each => typeof each === 'string')
  const owned = await Exercise.distinct('_id', { _id: { $in: ids }, user: userId })
  if (owned.length !== new Set(ids).size) throw httpError(400, 'Unknown exercise in workout')

  const added = exercises
    .filter(each => typeof each !== 'string')
    .map(each => new Exercise({ ...each, user: userId }))
  const unsaved = added.values()
  const all = exercises.map(each => typeof each === 'string' ? each : unsaved.next().value._id)
  await Exercise.insertMany(added)
  return { all, added: added.map(each => each._id) }
}
// post a new workout
workoutRouter.post('/', async (req, res) => {
  const body = parse(workoutBody, req.body)
  const { all, added } = await saveExercises(body.exercises, req.auth._id)
  try {
    const workout = await Workout.create({ ...body, exercises: all, user: req.auth._id, username: req.auth.username })
    return res.status(200).send(workout)
  }
  catch (err) {
    // don't leave exercises behind that belong to no workout
    await Exercise.deleteMany({ _id: { $in: added } })
    throw err
  }
})
// change a workout. Its exercises are replaced, not changed, because older workouts can share them
workoutRouter.put('/:workoutId', async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  requireOwner(workout, req)
  const body = parse(workoutBody, req.body)
  const { all, added } = await saveExercises(body.exercises, req.auth._id)
  let updatedWorkout
  try {
    updatedWorkout = await Workout.findByIdAndUpdate(
      workout._id,
      { $set: { ...body, exercises: all } },
      { returnDocument: 'after', runValidators: true }
    )
  }
  catch (err) {
    await Exercise.deleteMany({ _id: { $in: added } })
    throw err
  }
  const stillUsed = await Workout.distinct('exercises', { exercises: { $in: workout.exercises } })
  await Exercise.deleteMany({ _id: { $in: workout.exercises, $nin: stillUsed }, user: req.auth._id })
  return res.status(200).send(updatedWorkout)
})
// delete a workout, and its shared record if it has one
workoutRouter.delete('/:workoutId', async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  requireOwner(workout, req)
  await Shared.deleteMany({ sharedWorkout: workout._id })
  await Workout.deleteOne({ _id: workout._id })
  return res.status(200).send(workout)
})

module.exports = workoutRouter
