const express = require('express')
const exerciseRouter = express.Router()
const Exercise = require('../models/exercise')
const { parse, exerciseBody } = require('../lib/validation')

// get all of the user's exercises
exerciseRouter.get('/', async (req, res) => {
  return res.status(200).send(await Exercise.find({ user: req.auth._id }))
})
// post new exercise
exerciseRouter.post('/', async (req, res) => {
  const exercise = await Exercise.create({ ...parse(exerciseBody, req.body), user: req.auth._id })
  return res.status(200).send(exercise)
})

module.exports = exerciseRouter
