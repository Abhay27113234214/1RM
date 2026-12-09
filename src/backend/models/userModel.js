const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    "name":{type:String, required:true},
    "username": {type:String, required:true},
    "email": {type:String, required:true},
    "password": {type:String, required:true},
    "incomplete": {type:Boolean, default:true},
    age: {type: Number},
    sex: { type: String, enum: ["Man", "Woman", "Other"] },
    main_goal: { type: String },
    experience: { type: String, enum: ["Beginner", "Intermediate", "Advanced", "Elite"] }, // ek elite level bhi daalna chahiye 
    training_days: { type: Number }, // we will change this as you continue logging your workouts on the application 
    measurements: {
        height: { type: Number },
        weight: { type: Number },
        body_fat: { type: Number }
    },
    workouts: {type: [{type: mongoose.Schema.Types.ObjectId, ref: 'workouts'}], default: []},
    exercises: {
        type: [{
            'exercise': {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'exercises',
                required: true
            },
            'records':{
                'orm': { type: Number },
                'heaviest_weight' : { type: Number },
                'highest_volume' : { type: Number },
                'duration' : { type: Number }, // I think that this can be stored as a number as duration of an exercise is never going to exceed 
                // the limits an integer can store in js
                'most_reps' : { type: Number }
            }
        }]
    },
    following: {type: [{type: mongoose.Schema.Types.ObjectId, ref: 'users'}], default: []},
    followers: {type: [{type: mongoose.Schema.Types.ObjectId, ref: 'users'}], default: []},
    custom_exercises: {type: [{type: mongoose.Schema.Types.ObjectId, ref: 'exercises'}], default: []}
})

// now we will connect this schema with our table, or colllection 
const User = mongoose.model("users", userSchema)
module.exports = {User}