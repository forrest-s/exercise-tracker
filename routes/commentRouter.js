const express = require('express')
const commentRouter = express.Router()
const Comment = require('../models/questionComment')
const Forum = require('../models/forum')
const { findOr404, requireOwner } = require('../lib/http')

// get all comments
commentRouter.get('/', async (req, res) => {
  return res.status(200).send(await Comment.find())
})
// get all comments for a question
commentRouter.get('/:forumId', async (req, res) => {
  return res.status(200).send(await Comment.find({ questionId: req.params.forumId }))
})
// delete a comment
commentRouter.delete('/:commentId', async (req, res) => {
  const comment = await findOr404(Comment, req.params.commentId, 'Comment')
  requireOwner(comment, req)
  await Comment.deleteOne({ _id: comment._id })
  await Forum.updateOne({ _id: comment.questionId }, { $pull: { comments: comment._id } })
  return res.status(200).send(comment)
})

module.exports = commentRouter
