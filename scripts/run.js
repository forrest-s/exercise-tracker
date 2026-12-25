const { existsSync } = require('fs')
const mongoose = require('mongoose')

// runs a command on the database in MONGODB_URI, and says which one that is
async function runOnDatabase(command, options) {
  try {
    if (existsSync('.env')) process.loadEnvFile()
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI to the database to use')
    await mongoose.connect(process.env.MONGODB_URI, options)
    const { host, name } = mongoose.connection
    console.log(`Database: ${name} on ${host}`)
    await command()
  }
  catch (err) {
    console.error(err.message)
    process.exitCode = 1
  }
  finally {
    await mongoose.disconnect()
  }
}

module.exports = { runOnDatabase }
