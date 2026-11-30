/**
 * exerciseController.js
 * Controller layer for Exercises (MVC: Controller - CommonJS)
 * 
 * Handles:
 *   - getExercises: filter by ?muscle=, ?equipment=, ?q=
 *   - getExerciseById: retrieves by ID
 *   - createExercise: validates fields, rejects duplicates, creates custom exercise
 *   - updateExercise: updates exercise by ID
 *   - deleteExercise: deletes exercise by ID
 */

const mongoose = require('mongoose');
const Exercise = require('../models/exerciseModel');
const Muscle = require('../models/muscleModel');
const ExerciseType = require('../models/exerciseTypeModel');

/**
 * GET /api/exercises
 * Query filters:
 *   - muscle: filter by primary_muscle_group (case-insensitive)
 *   - equipment: filter by equipment_type (case-insensitive)
 *   - q: search exercise name
 */
const getExercises = async (req, res, next) => {
  try {
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const findMuscleByName = async (muscleName) => {
      const normalized = muscleName.trim().replace(/\s+/g, ' ');
      const pattern = escapeRegex(normalized).replace(/ /g, '\\s+');

      return await Muscle.findOne({
        name: new RegExp(`^${pattern}$`, 'i'),
      });
    };

    const { muscle, equipment, q } = req.query;
    const filter = {};

    if (muscle) {
      const muscle_document = await findMuscleByName(muscle) // uska document dhoond liya name k base pe
      if (muscle_document) {
        filter.primary_muscle_group = muscle_document._id; // uski _id ko filter k saath attach kr diya
      } else {
        return res.status(200).json([])
      }
    }
    if (equipment) {
      filter.equipment_type = new RegExp(`^${escapeRegex(equipment.trim())}$`, 'i');
    }
    if (q) {
      filter.name = new RegExp(escapeRegex(q.trim()), 'i');
    }

    // now that I have normalized the muscles and the exercises table, I have to change the way I fetch exercises by the 
    // primary muscle group that they target, I think first I'd have to find the id of the muscle and then all the exercises
    // that target that muscle    
    
    const exercises = await Exercise.find(filter).populate({path: 'primary_muscle_group', select: 'name'}).populate({path: 'exercise_type', select: "type"}).populate('other_muscles', 'name').sort({ name: 1 })
    // filter krne k baad vo saari exercises a jaayenge jisme vo muscle primary hai 
    // fir maine uss id ko populate krdi
    // fir sort krdiya result

    return res.status(200).json(exercises);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/exercises/:id
 * Retrieve a single exercise by ID
 */
const getExerciseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    const exercise = await Exercise.findById(id).populate({path:'primary_muscle_group', select: 'name'}).populate({path: 'exercise_type', select: 'type'}).populate('other_muscles', 'name');
    if (!exercise) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    return res.status(200).json(exercise);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/exercises
 * Creates a new custom exercise.
 * Validates: name, primary_muscle_group, exercise_type, duplicate name check.
 * Returns 201 with the created exercise.
 */
const createExercise = async (req, res, next) => {
  try {
    const {
      name,
      primary_muscle_group,
      exercise_type,
      equipment_type,
      other_muscles,
    } = req.body || {};

    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const toTrimmedString = (val) => {
      if (typeof val === 'string') return val.trim();
      if (val instanceof mongoose.Types.ObjectId) return val.toString();
      return '';
    };
    const findDocByIdOrField = async (Model, field, value) => {
      if (mongoose.Types.ObjectId.isValid(value)) {
        return Model.findById(value);
      }
      return Model.findOne({
        [field]: { $regex: new RegExp(`^${escapeRegex(value)}$`, 'i') },
      });
    };

    const trimmedName = toTrimmedString(name);
    const trimmedPrimaryMuscle = toTrimmedString(primary_muscle_group);
    const trimmedExerciseType = toTrimmedString(exercise_type);
    const trimmedEquipment = toTrimmedString(equipment_type);

    // 1. Validation: required fields
    if (!trimmedName) {
      return res.status(400).json({ success: false, message: 'Exercise name is required' });
    }
    if (!trimmedPrimaryMuscle) {
      return res.status(400).json({
        success: false,
        message: 'Primary muscle group is required (e.g. chest, back, legs)',
      });
    }
    if (!trimmedExerciseType) {
      return res.status(400).json({
        success: false,
        message: 'Exercise type is required (e.g. weight_and_reps, bodyweight_reps)',
      });
    }

    // 2. Check for duplicate name (case-insensitive)
    const existing = await Exercise.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `An exercise named "${trimmedName}" already exists`,
      });
    }

    // 3. Resolve Muscle and ExerciseType references
    const [primaryMuscleDoc, exerciseTypeDoc] = await Promise.all([
      findDocByIdOrField(Muscle, 'name', trimmedPrimaryMuscle),
      findDocByIdOrField(ExerciseType, 'type', trimmedExerciseType),
    ]);

    if (!primaryMuscleDoc) {
      return res.status(400).json({
        success: false,
        message: `Primary muscle group "${trimmedPrimaryMuscle}" not found`,
      });
    }
    if (!exerciseTypeDoc) {
      return res.status(400).json({
        success: false,
        message: `Exercise type "${trimmedExerciseType}" not found`,
      });
    }

    const otherMuscleIds = [];
    if (Array.isArray(other_muscles)) {
      const cleanedOtherMuscles = other_muscles.map(toTrimmedString).filter(Boolean);
      const seenIds = new Set();
      const resolvedMuscles = await Promise.all(
        cleanedOtherMuscles.map(async (muscleValue) => ({
          muscleValue,
          doc: await findDocByIdOrField(Muscle, 'name', muscleValue),
        }))
      );

      for (const { muscleValue, doc } of resolvedMuscles) {
        if (!doc) {
          return res.status(400).json({
            success: false,
            message: `Other muscle "${muscleValue}" not found`,
          });
        }
        const idStr = doc._id.toString();
        if (!seenIds.has(idStr)) {
          seenIds.add(idStr);
          otherMuscleIds.push(doc._id);
        }
      }
    }

    // 4. Create and save custom exercise
    const newExercise = new Exercise({
      name: trimmedName,
      primary_muscle_group: primaryMuscleDoc._id,
      exercise_type: exerciseTypeDoc._id,
      equipment_type: trimmedEquipment || 'other',
      other_muscles: otherMuscleIds,
      is_custom: true,
    });

    const savedExercise = await newExercise.save();
    return res.status(201).json(savedExercise);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/exercises/:id
 * Update an existing exercise
 */
const updateExercise = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    const updated = await Exercise.findByIdAndUpdate(id, req.body, { // need to change the frontend to pass the appropriate request body here 
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/exercises/:id
 * Delete an exercise
 */
const deleteExercise = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    const deleted = await Exercise.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    return res.status(200).json({ success: true, message: 'Exercise deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getExercises,
  getExerciseById,
  createExercise,
  updateExercise,
  deleteExercise,
};
