const express = require('express')
const templateRouter = express.Router()
const Template = require('../models/template')
const { httpError } = require('../lib/http')
const { parse, templateBody } = require('../lib/validation')

// templates are private, so somebody else's is as good as missing
const own = req => ({ _id: req.params.templateId, user: req.auth._id })
function orNotFound(template) {
  if (!template) throw httpError(404, 'Template not found')
  return template
}

templateRouter.get('/', async (req, res) => {
  return res.status(200).send(await Template.find({ user: req.auth._id }))
})
templateRouter.post('/', async (req, res) => {
  const template = await Template.create({ ...parse(templateBody, req.body), user: req.auth._id })
  return res.status(201).send(template)
})
templateRouter.put('/:templateId', async (req, res) => {
  const changes = parse(templateBody, req.body)
  return res.status(200).send(orNotFound(await Template.findOneAndUpdate(own(req), { $set: changes }, { returnDocument: 'after' })))
})
templateRouter.delete('/:templateId', async (req, res) => {
  return res.status(200).send(orNotFound(await Template.findOneAndDelete(own(req))))
})

module.exports = templateRouter
