const mongoose = require('mongoose')

const setSchema = mongoose.Schema({
    "kg": {type: Number},
    "reps": {type: Number},
    "time": {type: Number},
    "distance": {type: Number}
},  { _id: false }) 

const workoutExerciseSchema = mongoose.Schema({
    "exercise":{
        type: mongoose.Schema.Types.ObjectId,
        ref: "exercises",
        required: true
    },
    "sets": [setSchema],
    "notes": {type: String},
    // "type": {type: String, default: 'weight_and_reps'} // iski zaroorat hai nhi ab kyunki ab to exercise mein hi uski type 
    // pata chl jaayegi
})

const commentSchema = mongoose.Schema({
    "user": {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "users"
    },
    "i": { type: String }, // initials of the user who commented 
    "n": { type: String }, // name of the user who commented 
    "h": { type: String }, // handle of the user who commented 
    "t": { type: Date, default: Date.now }, // the time at which the user commented
    "comment": { type: String, default: "" } // the actual comment 
}, { timestamps: true }) // vaise maine agr timestamps: true kr rakha hai to shyd time vali field ki zaroorat na pade

const workoutSchema = mongoose.Schema({
    "start_time": {type: Date, required: true},
    "exercises": {type: [workoutExerciseSchema], default: []},
    "title": {type: String, required: true},
    "description": {type: String, default: ""},
    "photos": {type: [String], default: []},
    "date": {type: Date, default: Date.now}, // this I think is redundant, because start_time is also going to store more or less the same thing
    "total_time": {type: Number},
    "total_volume": {type: Number},
    "spots": { type: [{type: mongoose.Schema.Types.ObjectId, ref: "users" }], default: [] },
    "comments": {type: [commentSchema], default: []},
    "user": { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true}
}, { timestamps: true })

const Workout = mongoose.model("workouts", workoutSchema)
module.exports = {Workout}