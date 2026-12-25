const mongoose = require('mongoose')
const Schema = mongoose.Schema

// a list of exercises to start workouts from. The weights and reps come from the last time they were done
const templateSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  exercises: [{
    _id: false,
    name: String,
    category: {
      title: String,
      id: Number
    },
    id: String,
    equipment: String
  }]
})

module.exports = mongoose.model('Template', templateSchema)
