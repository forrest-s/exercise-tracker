const mongoose = require('mongoose')
const Schema = mongoose.Schema

const exerciseSchema = new Schema({
    name: String,
    category: {
        title: String,
        id: Number
    },
    id: String,
    desc: String,
    // decides which picture the app draws. Older exercises don't have it
    equipment: {
        type: String,
        enum: ['barbell', 'dumbbell', 'kettlebell', 'machine', 'bodyweight']
    },
    sets: [{
        reps: Number,
        setNum: Number,
        weight: Number
    }],
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
})

module.exports = mongoose.model('Exercise', exerciseSchema)