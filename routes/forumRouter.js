const express = require('express')
const forumRouter = express.Router()
const Forum = require('../models/forum')
const Comment = require('../models/questionComment')
const { findOr404, requireOwner, toggleUser } = require('../lib/http')
const { parse, questionBody, commentBody } = require('../lib/validation')

// get all forum questions
forumRouter.get('/', async (req, res) => {
  return res.status(200).send(await Forum.find())
})
// get forum question by id
forumRouter.get('/:forumId', async (req, res) => {
  return res.status(200).send(await findOr404(Forum, req.params.forumId, 'Question'))
})
// post new forum question
forumRouter.post('/', async (req, res) => {
  const { question, category, subcategory } = parse(questionBody, req.body)
  const forum = await Forum.create({
    question,
    category: category || 'Other',
    subcategory: subcategory || 'other',
    user: req.auth._id,
    username: req.auth.username
  })
  return res.status(200).send(forum)
})
// post comment on question
forumRouter.post('/:forumId', async (req, res) => {
  const { comment: text } = parse(commentBody, req.body)
  const question = await findOr404(Forum, req.params.forumId, 'Question')
  const comment = await Comment.create({
    comment: text,
    questionId: question._id,
    user: req.auth._id,
    username: req.auth.username
  })
  await Forum.updateOne({ _id: question._id }, { $push: { comments: comment._id } })
  return res.status(200).send(comment)
})
// like/unlike a specific comment on a question
forumRouter.put('/:forumId/comments/:commentId', async (req, res) => {
  const comment = await findOr404(Comment, req.params.commentId, 'Comment')
  return res.status(200).send(await toggleUser(Comment, comment, 'agree', req.auth._id))
})
// like/unlike a question
forumRouter.put('/:forumId/like', async (req, res) => {
  const question = await findOr404(Forum, req.params.forumId, 'Question')
  return res.status(200).send(await toggleUser(Forum, question, 'likes', req.auth._id))
})
// delete a question and its comments
forumRouter.delete('/:questionId', async (req, res) => {
  const question = await findOr404(Forum, req.params.questionId, 'Question')
  requireOwner(question, req)
  await Comment.deleteMany({ questionId: question._id })
  await Forum.deleteOne({ _id: question._id })
  return res.status(200).send(question)
})

module.exports = forumRouter
