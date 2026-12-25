const mongoose = require('mongoose')
const Schema = mongoose.Schema
const bcrypt = require('bcrypt')

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    lowercase: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  memberSince: {
    type: Date,
    default: Date.now
  },
  isAdmin: {
    type: Boolean,
    default: false
  }
})

// pre-save hook to encrypt user passwords on signup
userSchema.pre("save", async function(){
  if(!this.isModified("password")) return
  this.password = await bcrypt.hash(this.password, 10)
})

// method to check encrypted password on login
userSchema.methods.checkPassword = function(passwordAttempt){
  return bcrypt.compare(passwordAttempt, this.password)
}

// method to remove user's password for token/sending the response
userSchema.methods.withoutPassword = function(){
  const user = this.toObject()
  delete user.password
  return user
}

module.exports = mongoose.model("User", userSchema)