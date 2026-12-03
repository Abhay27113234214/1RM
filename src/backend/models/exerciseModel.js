const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true
    },
    equipment_type: {
      type: String,
      default: 'other',
      trim: true,
    }, // I wonder if I should change this to an enum, to only provide a specific set of equipment types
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
    created_by : {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      default: null
    }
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

exerciseSchema.index({ name: 1, created_by: 1 }, { unique: true });

const Exercise = mongoose.model('exercises', exerciseSchema);

module.exports = Exercise;
module.exports.Exercise = Exercise; // yeh kyu likha hai 
