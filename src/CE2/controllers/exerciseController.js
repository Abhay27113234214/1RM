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
const { User } = require('../models/userModel');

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

    const { muscle, equipment, q } = req.query; // how is this passed from the frontend ?????, what is query here 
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
    if (q && typeof q === 'string') {
      filter.name = new RegExp(escapeRegex(q.trim()), 'i');
    }
    filter.is_custom = false // only get the global exercises 

    // now that I have normalized the muscles and the exercises table, I have to change the way I fetch exercises by the 
    // primary muscle group that they target, I think first I'd have to find the id of the muscle and then all the exercises
    // that target that muscle    
    
    const exercises = await Exercise.find(filter).populate({path: 'primary_muscle_group', select: 'name'}).populate('other_muscles', 'name').sort({ name: 1 })
    // filter krne k baad vo saari exercises a jaayenge jisme vo muscle primary hai 
    // fir maine uss id ko populate krdi
    // fir sort krdiya result

    return res.status(200).json(exercises);
  } catch (err) {
    return res.status(500).send({
      success: false,
      reason: err
    })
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

    const exercise = await Exercise.findById(id).populate({path:'primary_muscle_group', select: 'name'}).populate('other_muscles', 'name');
    if (!exercise) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    return res.status(200).json(exercise);
  } catch (err) {
    return res.status(500).send({
      success: false,
      reason: err
    })
  }
};

/**
 * POST /api/exercises
 * Creates a new custom exercise.
 * Validates: name, primary_muscle_group, exercise_type, duplicate name check.
 * Returns 201 with the created exercise.
 */
const createExercise = async (request, response, next) => {
  try {
    const {
      name, // this is a string 
      primary_muscle_group, // I have a dedicated collection for this now
      // the frontend should return ids for the muscle groups here 

      exercise_type, // I have a dedicated collection for this now
      // the frontend should return ids for the muscle groups here 

      equipment_type, // this is also a string
      other_muscles, // this is an array of muscle objects
      // the frontend should return an array of ids for the muslce groups here
    } = request.body || {};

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

        const escapedValue = escapeRegex(value.trim());

        const regex = new RegExp(
            `\\b${escapedValue}\\b`,
            'i'
        );

        return Model.findOne({
            [field]: { $regex: regex }
        });
    };

    const trimmedName = toTrimmedString(name);
    const trimmedPrimaryMuscle = toTrimmedString(primary_muscle_group);
    const trimmedExerciseType = toTrimmedString(exercise_type);
    const trimmedEquipment = toTrimmedString(equipment_type);

    if (!trimmedName || !trimmedPrimaryMuscle || !trimmedExerciseType) {
      return response.status(400).json({
        success: false,
        reason: 'complete_info_not_provided',
      });
    }

    // 2. Check for duplicate name (case-insensitive)
    const existing = await Exercise.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
      created_by: request.user.id
    });
    // here I think that if the user is creating an exercise, it is meant to be in his personal collection of 
    // exercises, so instead of checking the global exercise space for the exercise mentioned, I think that we 
    // should check the custom_exercises array of the user
    // but what if we check the global space for the exercise mentioned and then check if that exercise was 
    // created by this user then there is no need to create this exercise again, but if it was created by some other 
    // user then the user is allowed to create this exercise for himself

    if (existing) {
      return response.status(400).json({
        success: false,
        reason: `exercise_already_exists`,
      });
    }

    // 3. Resolve Muscle and ExerciseType references
    const [primaryMuscleDoc, userExists] = await Promise.all([
      findDocByIdOrField(Muscle, 'name', trimmedPrimaryMuscle),
      User.exists({_id: request.user.id})
    ]);

    if (!primaryMuscleDoc) {
      return response.status(404).json({
        success: false,
        reason: `muscle_group_not_found`,
      });
    }
    if (!userExists) {
      return response.status(404).send({
        success: false,
        reason: 'user_not_found'
      })
    }

    let parsedOtherMuscles = other_muscles;                                                                        
   if (typeof other_muscles === 'string' && other_muscles.trim()) {                                                                       
      try {                                                                                                        
        parsedOtherMuscles = JSON.parse(other_muscles);                                                            
      } catch {                                                                                                    
        return response.status(400).json({                                                                         
          success: false,                                                                                          
          reason: 'invalid_other_muscles_format',                                                                  
        });                                                                                                        
      }                                                                                                            
    }                                                                                                              
    
    const otherMuscleIds = [];
    if (Array.isArray(parsedOtherMuscles)) {                                                                       
      const cleanedOtherMuscles = parsedOtherMuscles.map(toTrimmedString).filter(Boolean);
      const seenIds = new Set();
      const resolvedMuscles = await Promise.all(
        cleanedOtherMuscles.map(async (muscleValue) => ({
          muscleValue,
          doc: await findDocByIdOrField(Muscle, 'name', muscleValue),
        }))
      );

      for (const { muscleValue, doc } of resolvedMuscles) {
        if (!doc) {
          return response.status(404).json({
            success: false,
            reason: `muscle_group_not_found`,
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
      exercise_type: trimmedExerciseType,
      equipment_type: trimmedEquipment || 'other',
      other_muscles: otherMuscleIds,
      created_by: request.user.id,
      is_custom: true,
    });

    const savedExercise = (await newExercise.save())
    if (!savedExercise) {
      return response.status(500).send({
        success: false,
        reason: 'internal_server_error'
      })
    }
    await savedExercise.populate([{path: 'primary_muscle_group', select: 'name'}, {path: 'other_muscles', select: 'name'}])

    const updated_user = await User.findByIdAndUpdate(request.user.id, { $addToSet: { 'custom_exercises' : savedExercise._id } })

    return response.status(201).send({
      success: true,
      savedExercise
    })
  } catch (error) {
    return response.status(500).send({
      success: false,
      error
    })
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

    const exercise = await Exercise.findById(id);
    if (!exercise.toObject().is_custom || exercise.toObject().created_by.toString() != request.user.id) {
      return res.status(409).send({
        success: false,
        reason: 'operation_not_allowed'
      })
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
    return res.status(500).send({
      success: false,
      reason: err
    })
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

    const exercise = await Exercise.findById(id);
    if (!exercise.toObject().is_custom || exercise.toObject().created_by.toString() != request.user.id) {
      return res.status(409).send({
        success: false,
        reason: 'operation_not_allowed'
      })
    }

    const deleted = await Exercise.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }

    return res.status(200).json({ success: true, message: 'Exercise deleted successfully' });
  } catch (err) {
    return res.status(500).send({
      success: false,
      reason: err
    })
  }
};

const getCustomExercises = async (request, response) => {
  try {
    const user_id = request.user.id
    const user = await User.findById(user_id).populate({
      path: 'custom_exercises', 
      select: ['_id', 'name', 'equipment_type', 'primary_muscle_group', 'other_muscles', 'exercise_type', 'is_custom'],
      populate: [{
        path: 'exercise_type', 
        select: 'type'
      },
      {
        path: 'primary_muscle_group',
        select: 'name'
      },
      {
        path: 'other_muscles',
        select: 'name'
      }]
    })
    if (!user) {
      return response.status(404).send({
        success: false,
        reason: 'user_not_found'
      })
    }
    const exercises = user.toObject().custom_exercises
    return response.status(200).send({
      success: true,
      exercises
    })
  } catch (error) {
    return response.status(500).send({
      success: false,
      reason: error
    })
  }
}

module.exports = {
  getExercises,
  getExerciseById,
  createExercise,
  updateExercise,
  deleteExercise,
  getCustomExercises
};
