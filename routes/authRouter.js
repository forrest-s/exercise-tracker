const express = require('express')
const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const authRouter = express.Router()
const User = require('../models/user.js')
const { signToken } = require('../lib/auth')
const { httpError } = require('../lib/http')
const { parse, signupBody, loginBody } = require('../lib/validation')

// limits password guessing: 10 failed logins per username and address every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => `${ipKeyGenerator(req.ip)}|${String(req.body?.username).toLowerCase()}`,
  message: { errMsg: 'Too many login attempts. Try again in 15 minutes.' }
})

// Signup
authRouter.post('/signup', async (req, res) => {
  const { username, password } = parse(signupBody, req.body)
  const taken = httpError(403, 'That username is already taken')
  if (await User.exists({ username })) throw taken
  // only these fields, so a request can't set isAdmin
  const user = await User.create({ username, password }).catch(err => {
    // two signups for the same name at the same time
    throw err.code === 11000 ? taken : err
  })
  return res.status(201).send({ token: signToken(user), user: user.withoutPassword() })
})

// Login
authRouter.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = parse(loginBody, req.body)
  const user = await User.findOne({ username })
  const isMatch = user && await user.checkPassword(password)
  if (!isMatch) throw httpError(403, 'Username or Password are incorrect')
  return res.status(200).send({ token: signToken(user), user: user.withoutPassword() })
})

module.exports = authRouter
