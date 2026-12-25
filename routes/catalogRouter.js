const express = require('express')
const catalogRouter = express.Router()
const CatalogExercise = require('../models/catalogExercise')

// get every exercise there is to pick from
catalogRouter.get('/', async (req, res) => {
  const exercises = await CatalogExercise.find().select('-_id').lean()
  return res.status(200).send(exercises.sort((a, b) => a.name.localeCompare(b.name)))
})

module.exports = catalogRouter
