const mongoose = require('mongoose');

const muscleSchema = new mongoose.Schema(
  {
    name: {type: String},
    image: {type: String}
  }
);

const Muscle = mongoose.model('muscles', muscleSchema);

module.exports = Muscle;