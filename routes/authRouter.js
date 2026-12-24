const express = require('express')
const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const authRouter = express.Router()
const User = require('../models/user.js')
const { signToken } = require('../lib/auth')
const { asyncRoute, httpError } = require('../lib/http')

const MIN_PASSWORD_LENGTH = 8

function readCredentials(req) {
  const { username, password } = req.body
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    throw httpError(400, 'Username and password are required')
  }
  return { username: username.toLowerCase(), password }
}

// limits password guessing: 10 failed logins per username and address every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => `${ipKeyGenerator(req.ip)}|${String(req.body.username).toLowerCase()}`,
  message: { errMsg: 'Too many login attempts. Try again in 15 minutes.' }
})

// Signup
authRouter.post('/signup', asyncRoute(async (req, res) => {
  const { username, password } = readCredentials(req)
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw httpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  }
  const taken = httpError(403, 'That username is already taken')
  if (await User.exists({ username })) throw taken
  // only these fields, so a request can't set isAdmin
  const user = await User.create({ username, password }).catch(err => {
    // two signups for the same name at the same time
    throw err.code === 11000 ? taken : err
  })
  return res.status(201).send({ token: signToken(user), user: user.withoutPassword() })
}))

// Login
authRouter.post('/login', loginLimiter, asyncRoute(async (req, res) => {
  const { username, password } = readCredentials(req)
  const user = await User.findOne({ username })
  const isMatch = user && await user.checkPassword(password)
  if (!isMatch) throw httpError(403, 'Username or Password are incorrect')
  return res.status(200).send({ token: signToken(user), user: user.withoutPassword() })
}))

module.exports = authRouter
