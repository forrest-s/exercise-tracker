const { existsSync } = require('fs')
const mongoose = require('mongoose')

if (existsSync('.env')) process.loadEnvFile()

const { PORT, MONGODB_URI, SECRET } = process.env

const missing = Object.entries({ MONGODB_URI, SECRET }).filter(([, value]) => !value).map(([name]) => name)
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

const app = require('./app')
const port = PORT || 9000

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to mongodb')
    app.listen(port, () => console.log(`server is on ${port}`))
  })
  .catch(err => {
    console.error('Could not connect to mongodb:', err.message)
    process.exit(1)
  })
