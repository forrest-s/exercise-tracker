const mongoose = require('mongoose')
const Schema = mongoose.Schema

// the exercises to pick from. Workouts keep their own copy, so changing this list doesn't change them
const catalogExerciseSchema = new Schema({
  // what wger calls it. Exercises added by hand don't need one, and the import leaves those alone
  id: {
    type: String,
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    required: true
  },
  category: {
    title: {
      type: String,
      enum: ['abs', 'arms', 'back', 'calves', 'chest', 'legs', 'shoulders', 'cardio'],
      required: true
    },
    id: {
      type: Number,
      required: true
    }
  },
  equipment: {
    type: String,
    enum: ['barbell', 'dumbbell', 'kettlebell', 'machine', 'bodyweight', 'cardio'],
    required: true
  }
}, { versionKey: false })

module.exports = mongoose.model('catalog-exercise', catalogExerciseSchema)
