const express = require('express')
const forumRouter = express.Router()
const Forum = require('../models/forum')
const Comment = require('../models/questionComment')
const Workout = require('../models/workout')
const Shared = require('../models/sharedWorkout')
const { asyncRoute, findOr404, requireOwner, toggleUser } = require('../lib/http')

// get all forum questions
forumRouter.get('/', asyncRoute(async (req, res) => {
  return res.status(200).send(await Forum.find())
}))
// get all shared workouts from workout db w/ shared flag
forumRouter.get('/share', asyncRoute(async (req, res) => {
  return res.status(200).send(await Workout.find({ 'shared.isShared': true }))
}))
// get liked workouts
forumRouter.get('/share/liked', asyncRoute(async (req, res) => {
  return res.status(200).send(await Shared.find({ likeWorkout: req.user._id }))
}))
// get all comments on questions by a user
forumRouter.get('/comments', asyncRoute(async (req, res) => {
  return res.status(200).send(await Comment.find({ user: req.user._id }))
}))
// get forum question by id
forumRouter.get('/:forumId', asyncRoute(async (req, res) => {
  return res.status(200).send(await findOr404(Forum, req.params.forumId, 'Question'))
}))
// post new forum question
forumRouter.post('/', asyncRoute(async (req, res) => {
  const { question, category, subcategory } = req.body
  const forum = await Forum.create({
    question,
    category: category || 'Other',
    subcategory: subcategory || 'other',
    user: req.user._id,
    username: req.user.username
  })
  return res.status(200).send(forum)
}))
// post comment on question
forumRouter.post('/:forumId', asyncRoute(async (req, res) => {
  const question = await findOr404(Forum, req.params.forumId, 'Question')
  const comment = await Comment.create({
    comment: req.body.comment,
    questionId: question._id,
    user: req.user._id,
    username: req.user.username
  })
  await Forum.updateOne({ _id: question._id }, { $push: { comments: comment._id } })
  return res.status(200).send(comment)
}))
// get all comments
forumRouter.get('/:forumId/comments/', asyncRoute(async (req, res) => {
  return res.status(200).send(await Comment.find({ questionId: req.params.forumId }))
}))
// get a specific comment
forumRouter.get('/:forumId/comments/:commentId', asyncRoute(async (req, res) => {
  return res.status(200).send(await findOr404(Comment, req.params.commentId, 'Comment'))
}))
// like/unlike a specific comment on a question
forumRouter.put('/:forumId/comments/:commentId', asyncRoute(async (req, res) => {
  const comment = await findOr404(Comment, req.params.commentId, 'Comment')
  return res.status(200).send(await toggleUser(Comment, comment, 'agree', req.user._id))
}))
// like/unlike a question
forumRouter.put('/:forumId/like', asyncRoute(async (req, res) => {
  const question = await findOr404(Forum, req.params.forumId, 'Question')
  return res.status(200).send(await toggleUser(Forum, question, 'likes', req.user._id))
}))
// delete a question and its comments
forumRouter.delete('/:questionId', asyncRoute(async (req, res) => {
  const question = await findOr404(Forum, req.params.questionId, 'Question')
  requireOwner(question, req)
  await Comment.deleteMany({ questionId: question._id })
  await Forum.deleteOne({ _id: question._id })
  return res.status(200).send(question)
}))

module.exports = forumRouter
