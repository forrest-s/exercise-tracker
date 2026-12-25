const express = require('express')
const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const authRouter = express.Router()
const User = require('../models/user.js')
const { signToken } = require('../lib/auth')
const { demoLogin } = require('../lib/demo')
const { httpError } = require('../lib/http')
const { parse, signupBody, loginBody } = require('../lib/validation')

// Render is behind Cloudflare, which puts the visitor's address in this header and replaces a faked one.
// req.ip can be the address of a proxy, which many visitors share
const addressOf = req => ipKeyGenerator(req.get('CF-Connecting-IP') || req.ip)

// limits password guessing: 10 failed logins per username and address every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => `${addressOf(req)}|${String(req.body?.username).toLowerCase()}`,
  message: { errMsg: 'Too many login attempts. Try again in 15 minutes.' }
})

// limits bots: 5 new accounts per address every hour. Failed signups, like a name that is taken, don't count
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: addressOf,
  message: { errMsg: 'Too many new accounts from your network. Try again in an hour.' }
})

// Signup
authRouter.post('/signup', signupLimiter, async (req, res) => {
  // people can't see this field, but simple bots fill in everything
  if (req.body?.referral) throw httpError(400, 'Your browser filled in a hidden field. Reload the page and type your details in.')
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

// Look around as a sample user, without an account
authRouter.post('/demo', async (req, res) => {
  return res.status(200).send(await demoLogin())
})

module.exports = authRouter
