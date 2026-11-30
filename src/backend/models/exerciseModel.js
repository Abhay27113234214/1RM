const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true,
      unique: true,
    },
    equipment_type: {
      type: String,
      default: 'other',
      trim: true,
    },
    primary_muscle_group: {
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'muscles',
      required: [true, 'Primary muscle group is required']
    },
    other_muscles: { type: [{type: mongoose.Schema.Types.ObjectId, ref: 'muscles'}], default: [] },
    exercise_type: {
      type: mongoose.Schema.Types.ObjectId, ref: 'exerciseTypes', required: [true, "Exercise type is required"]
    },
    is_custom: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Exercise = mongoose.model('exercises', exerciseSchema);

module.exports = Exercise;
module.exports.Exercise = Exercise; // yeh kyu likha hai 
