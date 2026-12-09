const { User } = require("../models/userModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const cloudinary = require('../config/cloudinary');
const fs = require('fs/promises');
const { Workout } = require('../models/workoutModel');
const { Exercise } = require('../models/exerciseModel');
const { request } = require("http");
const { default: mongoose } = require("mongoose");
const { escape } = require("lodash");
const { ObjectId } = require("bson");

cloudinary.config({
    secure: true
});

require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env")
});

const SECRET_KEY = process.env.SECRET_KEY

const submitWorkout = async (request, response) => {
    const files = request.files || [];

    try {
        const {
            start_time,
            title,
            description,
            total_time,
            total_volume,
            comments
        } = request.body;

        const current_user = await User.findById(request.user.id)
        if (!current_user) {
            return response.status(404).send({
                success: false,
                reason: 'user_not_found'
            })
        }

        // const exerciseDictionary = JSON.parse(
        //     request.body.exercises || '{}'
        // );
        const exerciseDictionary = request.body.exercises

        // I am going to change the function below to use Exercise IDs to get exercises as IDs are indexed and that may speed up some of the 
        // fetching and computation. 
        // That change is going to be based on the assumption that the frontend is going to give the backend the ID of the exercise as well 


        const rawExercises = await Promise.all(
            Object.entries(exerciseDictionary).map(
                async ([exerciseName, exerciseData]) => {
                    const id = exerciseData?.id
                    let exercise = null
                    if (!mongoose.Types.ObjectId.isValid(id)) {
                        const cleanName = exerciseName.trim();
                        if (cleanName){
                            const escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                            exercise = await Exercise.findOne({
                                name: new RegExp(`^${escapedName}$`, 'i')
                            });
                        }
                    } else {
                        exercise = await Exercise.findById(id);
                    }

                    if (!exercise) return null

                    const sets = Object.entries(
                        exerciseData.sets || {}
                    )
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([, set]) => {
                            const convertedSet = {};

                            if (set.reps !== undefined && set.reps !== '') {
                                convertedSet.reps = Number(set.reps) || 0;
                            }
                            if (set.kg !== undefined && set.kg !== '') {
                                convertedSet.kg = Number(set.kg);
                            }
                            if (set.time !== undefined && set.time !== '') {
                                convertedSet.time = Number(set.time); // time is now stored in number format, so necessary changes need to be made to the frontend
                            }
                            if (set.distance !== undefined && set.distance !== '') {
                                convertedSet.distance = Number(set.distance);
                            }

                            return convertedSet;
                        });

                    return {
                        "exercise": exercise._id,
                        "exercise_type": exercise.exercise_type,
                        sets,
                        notes: exerciseData.notes || '',
                    };
                }
            )
        );

        const exercises = rawExercises.filter(Boolean)

        const photoUrls = await Promise.all(
            files.map(async file => {
                const result = await cloudinary.uploader.upload(
                    file.path,
                    {
                        folder: 'workout-photos',
                        use_filename: true,
                        unique_filename: true,
                        overwrite: false
                    }
                );

                return result.secure_url;
            })
        );

        const parsedComments = comments
            ? JSON.parse(comments)
            : [];

        const rawVolume = (total_volume !== undefined && total_volume !== '') ? Number(total_volume) : undefined; // total_volume is supposed to be a number now, so necessary changes need to be made to the frontend now
        const workout = await Workout.create({
            start_time: new Date(start_time), // this means that start_time now needs to be recorded in the frontend using Date and not seconds from Unix epoch 
            exercises,
            title,
            description: description || '',
            photos: photoUrls,
            date: Date.now(),
            total_time: total_time || undefined, // this is also supposed to be a number in the frontend
            total_volume: rawVolume, // this is also supposed to be a number in the frontend 
            comments: parsedComments,
            user: request.user.id // the user object that is being used here is from the authentication middleware, which is why 
            // the id is being accessed by .id and not ._id unlike when the user object is fetched from mongoDB 
        });

        // updating the records a user might have
        for (const exercise of exercises) {
            let found = false
            const exercise_in_user = current_user.exercises.find((exer) => {
                if (exer.exercise.toString() === exercise.exercise.toString()) {
                    found = true
                    return true
                }
            }) || {}
            let hw = exercise_in_user?.records?.heaviest_weight || 0
            let hv = exercise_in_user?.records?.highest_volume || 0
            let dur = exercise_in_user?.records?.duration || 0
            let hr = exercise_in_user?.records?.most_reps || 0
            let horm = exercise_in_user?.records?.orm || 0
            const exercise_type = exercise.exercise_type
            if (typeof exercise_type === 'string' && exercise_type.trim()) {
                if (exercise_type === 'weight_and_reps') {
                    for (const set of exercise.sets) {
                        if ((set?.reps || 0) == 0) continue;
                        let volume = (set?.kg || 0) * (set?.reps || 0)
                        if (volume > hv) hv = volume
                        let weight = (set?.kg) || 0 
                        if (weight > hw) hw = weight 
                        let orm = weight * (1 + (set?.reps || 0)/30)
                        if ((set?.reps || 0) === 1) orm = weight
                        if (orm > horm) horm = orm 
                        dur = null
                        hr = null
                    }
                } else if (exercise_type === 'weighted_bodyweight') {
                    for (const set of exercise.sets) {
                        let volume = ((set?.kg || 0) + (current_user.measurements?.weight || 0))*(set?.reps || 0)
                        if (volume > hv) hv = volume
                        let weight = set?.kg || 0
                        if (weight > hw) hw = weight
                        horm = null
                        dur = null 
                        hr = null
                    }
                } else if (exercise_type === 'bodyweight_and_reps') {
                    for (const set of exercise.sets) {
                        let reps = set?.reps || 0
                        if (reps > hr) hr = reps
                    }
                    horm = null
                    dur = null
                    hw = null
                    hv = null
                } else if (exercise_type === 'duration') {
                    for (const set of exercise.sets) {
                        let duration = set?.time || 0
                        if (duration > dur) dur = duration
                    }
                }
            }
            const toStore = {
                "exercise": new ObjectId(exercise.exercise.toString()),
                "records": {
                    "orm": horm,
                    "heaviest_weight": hw,
                    "highest_volume": hv,
                    "duration": dur,
                    "most_reps": hr
                }
            }

            // replacing or adding the old exercise object with the new one 
            if (found) {
                current_user.exercises = current_user.exercises.map((ex) => ex.exercise.toString() === exercise.exercise.toString() ? toStore : ex )
            } else {
                current_user.exercises.push(toStore)
            }
            
            found = false
        }


        const updated_current_user = await User.findByIdAndUpdate(request.user.id, { $set : {"exercises" : current_user.exercises} }, {returnDocument: 'after'}, { $addToSet: { 'workouts' : workout._id }})
        if (!updated_current_user) {
            return response.status(500).send({
                success: false,
                reason: 'internal_server_error'
            })
        }

        return response.status(201).json({
            success: true,
            workout
        });

    } catch (error) {
        console.error('Error submitting workout:', error);

        return response.status(500).json({
            success: false,
            reason: 'workout_submission_failed'
        });

    } finally {
        for (const file of files) {
            fs.unlink(file.path).catch(error => {
                console.error("File cleanup failed:", error);
            });
        }
    }
};

// this function now returns workouts with an extra field called hasSpotted which the frontend can use 
// to check whether the user spotted a workout previously or not, without making another request to the server 
const getWorkouts = async (request, response) => {
    try {
        const { filter = {}, sort } = request.body || {};

        const workouts = await Workout.find(filter, {
            start_time: 1,
            title: 1,
            description: 1,
            photos: 1,
            date: 1,
            spots: 1,
            comments: 1,
            createdAt: 1,
            updatedAt: 1,
            exercises: 1,
            user: 1,
            total_time: 1,
            total_volume: 1,
            hasSpotted: { $in : [new mongoose.Types.ObjectId(request.user.id), { $ifNull: ["$spots", []]}] }
        })
            .populate('user', 'name username email')
            .populate({path: 'exercises.exercise'})
            .populate('comments.user', 'name username')
            .sort(sort);

        return response.status(200).json({
            success: true,
            workouts
        });
    } catch (error) {
        console.error(error);

        return response.status(500).json({
            success: false,
            reason: 'failed_to_fetch_workouts'
        });
    }
};

const getWorkout = async (request, response) => {
    try {
        const rawId = request.params.id || '';
        const id = rawId.startsWith(':') ? rawId.slice(1) : rawId;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(422).send({
                success: false,
                reason: 'invalid_id'
            })
        }
        const workout = await Workout.findById(id, {
            start_time: 1,
            title: 1,
            description: 1,
            photos: 1,
            date: 1,
            spots: 1,
            comments: 1,
            createdAt: 1,
            updatedAt: 1,
            exercises: 1,
            user: 1,
            total_time: 1,
            total_volume: 1,
            hasSpotted: { $in : [new mongoose.Types.ObjectId(request.user.id), { $ifNull: ["$spots", []]}] }
        })
            .populate('user', 'name username email') // this is the mongoDB level join 
            .populate({path: 'exercises.exercise'}) // this is the mongoDB level join
            .populate('comments.user', 'name username');

        if (!workout) {
            return response.status(404).json({
                success: false,
                reason: 'workout_not_found'
            });
        }

        return response.status(200).json({
            success: true,
            workout
        });
    } catch (error) {
        console.error('getWorkout error:', error);
        return response.status(500).json({
            success: false,
            reason: error.message
        });
    }
};

// the function below is only called when a user wants to edit one of his old workouts and not in the case of spots and 
// comments 
const patchWorkout = async (request, response) => {
    try {
        const id = request.params.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(400).send({
                success: false,
                reason: 'invalid_id'
            })
        }
        const workout = await Workout.findById(id).populate({path: 'user', select: 'name'})
        if (!workout) {
            return response.status(404).send({
                success: false,
                reason: 'workout_not_found'
            })
        }
        if (workout.user._id.toString() !== request.user.id) {
            return response.status(403).send({
                success: false,
                reason: 'operation_not_allowed'
            })
        }
        const updated_workout = await Workout.findByIdAndUpdate(id, request.body, {returnDocument: 'after', runValidators: true}).populate({path: 'user', select: 'username name'})
        if (!updated_workout) {
            return response.status(422).send({
                success: false,
                reason: 'please_try_again'
            }) 
        }
        return response.status(200).send({
            success: true,
            workout: updated_workout
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
};

const deleteWorkout = async (request, response) => {
    try {
        const id = request.params.id 
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(400).send({
                success: false,
                reason: "invalid_id"
            })
        }
        const workout = await Workout.findById(id);
        if (!workout) {
            return response.status(404).send({
                success: false,
                reason: 'workout_not_found'
            })
        }
        if (workout.user.toString() !== request.user.id) {
            return response.status(403).send({
                success: false,
                reason: 'operation_not_allowed'
            })
        }
        const deleted = await Workout.findByIdAndDelete(id)
        const updated_user = await User.findByIdAndDelete(request.user.id, { $pull : {'workouts':id} })
        if (!deleted) {
            return response.status(404).send({
                success: false,
                reason: "workout_not_found"
            })
        }
        return response.status(200).send({
            success: true
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

// here is a decision that I made regarding the spot and unspot functionality 
// I could have made the spotting functionality as a toggle function, if it is there then remove it and if it is not 
// then add it, but that I think will only make things complicated so, I have decided to make spot and unspot different 
// functions with the toggle functionality in the hand of the frontend 
const spotWorkout = async (request, response) => {
    try {
        const id = request.params.id 
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(400).send({
                success: false,
                reason: 'invalid_id'
            })
        }
        const updated_workout = await Workout.findByIdAndUpdate(id, { $addToSet: { spots: request.user.id } }, {returnDocument: 'after'})
        if (!updated_workout) {
            return response.status(404).send({
                success: false,
                reason: 'workout_not_found'
            })
        }
        return response.status(200).send({
            success: true
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

const unspotWorkout = async (request, response) => {
    try {
        const id = request.params.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(400).send({
                success: false,
                reason: 'invalid_id'
            })
        }
        const updated_workout = await Workout.findByIdAndUpdate(id, { $pull: { spots: request.user.id } }, {returnDocument: 'after'})
        if (!updated_workout) {
            return response.status(404).send({
                success: false,
                reason: 'workout_not_found'
            })
        }
        return response.status(200).send({
            success: true
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

const commentOnWorkout = async (request, response) => {
    try {
        const workout_id = request.params.id
        if (!mongoose.Types.ObjectId.isValid(workout_id)) {
            return response.status(400).send({
                success: false,
                reason: 'invalid_id'
            })
        }
        const {comment} = request.body || {}
        if (typeof comment !== 'string' || !comment.trim()) {
            return response.status(400).send({
                success: false,
                reason: 'empty_comment'
            })
        }
        const updated_workout = await Workout.findByIdAndUpdate(workout_id, { $push: { comments: { user: request.user.id, comment: comment.trim() } } }, {returnDocument: 'after'})
        if (!updated_workout) {
            return response.status(404).send({
                success: false,
                reason: 'workout_not_found'
            })
        }
        return response.status(200).send({
            success: true
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

module.exports = { submitWorkout, getWorkouts, getWorkout, patchWorkout, deleteWorkout, spotWorkout, unspotWorkout, commentOnWorkout };