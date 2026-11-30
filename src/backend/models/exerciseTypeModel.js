const mongoose = require('mongoose');

const exerciseTypeSchema = new mongoose.Schema(
  {
    "type": {type: String},
    example: {type: String},
    measurement: {
        "reps": {type: Boolean},
        "weight": {type: Boolean},
        "time": {type: Boolean},
        "distance": {type: Boolean}
    }
  }
);

const ExerciseType = mongoose.model('exerciseTypes', exerciseTypeSchema);

module.exports = ExerciseType;