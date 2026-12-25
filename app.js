const path = require('path')
const express = require('express')
const morgan = require('morgan')
const { expressjwt } = require('express-jwt')
const { TOKEN_LIFETIME } = require('./lib/auth')
const { demoIsReadOnly } = require('./lib/demo')

const app = express()

// Render puts a proxy in front of the app
app.set('trust proxy', 1)

app.use(express.json())
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))
app.use(express.static(path.join(__dirname, 'client', 'build')))

app.use('/auth', require('./routes/authRouter.js'))
// sets req.auth. maxAge also expires tokens issued before tokens had an expiry
app.use('/api', expressjwt({ secret: process.env.SECRET, algorithms: ['HS256'], maxAge: TOKEN_LIFETIME }), demoIsReadOnly)
app.use('/api/exercise', require('./routes/exerciseRouter'))
app.use('/api/workout', require('./routes/workoutRouter'))
app.use('/api/template', require('./routes/templateRouter'))
app.use('/api/catalog', require('./routes/catalogRouter'))
app.use('/api/forum', require('./routes/forumRouter'))
app.use('/api/comment', require('./routes/commentRouter'))
app.use('/api', (req, res) => res.status(404).send({ errMsg: 'Not found' }))

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'))
})

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  // mongoose rejects malformed ids and invalid fields with these
  const badInput = err.name === 'CastError' || err.name === 'ValidationError'
  // errors thrown by routes and by express itself carry their own status
  const status = badInput ? 400 : err.status || 500
  if (status >= 500) console.error(err)
  return res.status(status).send({ errMsg: status >= 500 ? 'Something went wrong' : err.message })
})

module.exports = app
