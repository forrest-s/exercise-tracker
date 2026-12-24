const express = require('express')
// strict: DELETE /:workoutId must not match a trailing slash. An unshare request with an
// empty share id looks like /:workoutId/ and would otherwise delete the workout.
const workoutRouter = express.Router({ strict: true })
const Exercise = require('../models/exercise')
const Workout = require('../models/workout')
const Shared = require('../models/sharedWorkout')
const { asyncRoute, httpError, findOr404, requireOwner, toggleUser } = require('../lib/http')

// get all of the user's workouts with their exercises
workoutRouter.get('/', asyncRoute(async (req, res) => {
  return res.status(200).send(await Workout.find({ user: req.user._id }).populate('exercises'))
}))
// get all liked workouts
workoutRouter.get('/liked', asyncRoute(async (req, res) => {
  return res.status(200).send(await Shared.find({ likeWorkout: req.user._id }))
}))
// get all shared workouts, each with its workout and exercises
workoutRouter.get('/shared', asyncRoute(async (req, res) => {
  const shared = await Shared.find().populate({
    path: 'sharedWorkout',
    match: { 'shared.isShared': true },
    populate: { path: 'exercises' }
  })
  // older data has records whose workout was deleted
  return res.status(200).send(shared.filter(each => each.sharedWorkout))
}))
// like/unlike shared workout
workoutRouter.put('/shared/:sharedId', asyncRoute(async (req, res) => {
  const shared = await findOr404(Shared, req.params.sharedId, 'Shared workout')
  return res.status(200).send(await toggleUser(Shared, shared, 'likeWorkout', req.user._id))
}))
// get a specific workout with its exercises. Private workouts are only visible to their owner
workoutRouter.get('/:workoutId', asyncRoute(async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  if (String(workout.user) !== req.user._id && !workout.shared.isShared) {
    throw httpError(404, 'Workout not found')
  }
  return res.status(200).send(await workout.populate('exercises'))
}))
// share a workout
workoutRouter.post('/shared', asyncRoute(async (req, res) => {
  const workout = await findOr404(Workout, req.body.sharedWorkout, 'Workout')
  requireOwner(workout, req)
  if (workout.shared.isShared) throw httpError(403, 'workout has already been shared')
  const shared = await Shared.create({ sharedWorkout: workout._id })
  const updatedWorkout = await Workout.findByIdAndUpdate(
    workout._id,
    { $set: { 'shared.isShared': true, 'shared.sharedId': [shared._id] } },
    { returnDocument: 'after' }
  )
  return res.status(200).send(updatedWorkout)
}))
// make a workout private again
workoutRouter.delete('/:workoutId/shared', asyncRoute(async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  requireOwner(workout, req)
  await Shared.deleteMany({ sharedWorkout: workout._id })
  const updatedWorkout = await Workout.findByIdAndUpdate(
    workout._id,
    { $set: { 'shared.isShared': false, 'shared.sharedId': [] } },
    { returnDocument: 'after' }
  )
  return res.status(200).send(updatedWorkout)
}))
// post a new workout
workoutRouter.post('/', asyncRoute(async (req, res) => {
  const { title, date, duration, warmUp, exercises = [] } = req.body
  // sharing a workout shows its exercises, so they have to belong to the user
  const owned = await Exercise.distinct('_id', { _id: { $in: exercises }, user: req.user._id })
  if (owned.length !== new Set(exercises).size) throw httpError(400, 'Unknown exercise in workout')
  const workout = await Workout.create({
    title, date, duration, warmUp, exercises, user: req.user._id, username: req.user.username
  })
  return res.status(200).send(workout)
}))
// delete a workout, and its shared record if it has one
workoutRouter.delete('/:workoutId', asyncRoute(async (req, res) => {
  const workout = await findOr404(Workout, req.params.workoutId, 'Workout')
  requireOwner(workout, req)
  await Shared.deleteMany({ sharedWorkout: workout._id })
  await Workout.deleteOne({ _id: workout._id })
  return res.status(200).send(workout)
}))

module.exports = workoutRouter
