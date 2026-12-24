const mongoose = require('mongoose')
const Schema = mongoose.Schema

const sharedWorkoutSchema = new Schema({
    sharedWorkout: {
        type: Schema.Types.ObjectId,
        ref: 'Workout',
        required: true
    },
    sharedOn: {
        type: Date,
        default: Date.now
    },
    likeWorkout: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
    }],
    comments: {
        type: Schema.Types.ObjectId,
        ref: 'shared-comment'
    }
})

module.exports = mongoose.model('shared-workout', sharedWorkoutSchema)