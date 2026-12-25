const jwt = require('jsonwebtoken')

const TOKEN_LIFETIME = '7d'

const signToken = (user, claims) => jwt.sign({ ...user.withoutPassword(), ...claims }, process.env.SECRET, { expiresIn: TOKEN_LIFETIME })

module.exports = { TOKEN_LIFETIME, signToken }
