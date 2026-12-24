const jwt = require('jsonwebtoken')

const TOKEN_LIFETIME = '7d'

const signToken = user => jwt.sign(user.withoutPassword(), process.env.SECRET, { expiresIn: TOKEN_LIFETIME })

module.exports = { TOKEN_LIFETIME, signToken }
