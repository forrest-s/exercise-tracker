const path = require('path')
const express = require('express')
const morgan = require('morgan')
const expressJwt = require('express-jwt')
const { TOKEN_LIFETIME } = require('./lib/auth')

const app = express()

// Render puts a proxy in front of the app
app.set('trust proxy', 1)

app.use(express.json())
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))
app.use(express.static(path.join(__dirname, 'client', 'build')))

app.use('/auth', require('./routes/authRouter.js'))
// sets req.user. maxAge also expires tokens issued before tokens had an expiry
app.use('/api', expressJwt({ secret: process.env.SECRET, algorithms: ['HS256'], maxAge: TOKEN_LIFETIME }))
app.use('/api/exercise', require('./routes/exerciseRouter'))
app.use('/api/workout', require('./routes/workoutRouter'))
app.use('/api/forum', require('./routes/forumRouter'))
app.use('/api/comment', require('./routes/commentRouter'))
app.use('/api', (req, res) => res.status(404).send({ errMsg: 'Not found' }))

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'))
})

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  // mongoose rejects malformed ids and invalid fields with these
  const badInput = err.name === 'CastError' || err.name === 'ValidationError'
  const status = badInput ? 400 : err.status || (res.statusCode >= 400 ? res.statusCode : 500)
  if (status >= 500) console.error(err)
  return res.status(status).send({ errMsg: status >= 500 ? 'Something went wrong' : err.message })
})

module.exports = app
