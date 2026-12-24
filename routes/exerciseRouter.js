const express = require('express')
const exerciseRouter = express.Router()
const Exercise = require('../models/exercise')
const { asyncRoute } = require('../lib/http')

// get all of the user's exercises
exerciseRouter.get('/', asyncRoute(async (req, res) => {
  return res.status(200).send(await Exercise.find({ user: req.user._id }))
}))
// post new exercise
exerciseRouter.post('/', asyncRoute(async (req, res) => {
  const { name, category, id, desc, sets } = req.body
  const exercise = await Exercise.create({ name, category, id, desc, sets, user: req.user._id })
  return res.status(200).send(exercise)
}))

module.exports = exerciseRouter
