// Runs the built app with a temporary database that has sample users and the exercise list:
//   npm run build, then npm run local
// Everything is gone when it stops, and it never touches the database in .env.
const { randomBytes } = require('crypto')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const { importExercises } = require('./import-exercises')
const { addSampleData } = require('./sample-data')

async function main() {
  const mongo = await MongoMemoryServer.create()
  const secret = () => randomBytes(9).toString('base64url')
  const password = secret()
  Object.assign(process.env, { MONGODB_URI: mongo.getUri(), SECRET: secret() })

  await mongoose.connect(process.env.MONGODB_URI)
  const { users } = await addSampleData({ password })
  await importExercises().catch(err => console.error(`The exercise list is empty: ${err.message}`))
  await mongoose.disconnect()

  console.log(`Open http://localhost:${process.env.PORT || 9000} and sign up, or log in with password ${password} as:`)
  console.log(users.join(', '))
  require('../server')
}

main().catch(err => {
  console.error(err.message)
  process.exit(1)
})
