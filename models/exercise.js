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
        enum: ['barbell', 'dumbbell', 'kettlebell', 'machine', 'bodyweight', 'cardio']
    },
    // lifts have reps and weight, cardio has miles and seconds
    sets: [{
        reps: Number,
        setNum: Number,
        weight: Number,
        miles: Number,
        seconds: Number
    }],
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
})

module.exports = mongoose.model('Exercise', exerciseSchema)