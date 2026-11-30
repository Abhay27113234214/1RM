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

        const exerciseDictionary = JSON.parse(
            request.body.exercises || '{}'
        );

        const exercises = await Promise.all(
            Object.entries(exerciseDictionary).map(
                async ([exerciseName, exerciseData]) => {
                    const cleanName = exerciseName.trim();
                    const escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    let exercise = await Exercise.findOne({
                        name: new RegExp(`^${escapedName}$`, 'i')
                    });

                    // why this creation step, this is not needed, exercise creation is a whole different function 
                    // if (!exercise) {
                    //     exercise = await Exercise.create({
                    //         name: cleanName,
                    //         primary_muscle_group: 'other',
                    //         exercise_type: exerciseData.type || 'weight_and_reps',
                    //         measurement: ['reps', 'kg'],
                    //         is_custom: true
                    //     });
                    // }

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
                        exercise: exercise._id,
                        sets,
                        notes: exerciseData.notes || '',
                    };
                }
            )
        );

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

const getWorkouts = async (request, response) => {
    try {
        const filter = request.body.filter || {};
        const sort = request.body.sort || { start_time: -1 }; // I hope mujhe isme koi changes krne ki zaroorat na pade, 
        // kyunki this was written with the assumption that the start_time will be stored as a number

        const workouts = await Workout.find(filter)
            .populate('user', 'name username email')
            .populate('exercises.exercise')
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
        const workout = await Workout.findById(id)
            .populate('user', 'name username email') // this is the mongoDB level join 
            .populate('exercises.exercise'); // this is the mongoDB level join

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

const patchWorkout = async (request, response) => {
    try {
        const rawId = request.params.id || '';
        const id = rawId.startsWith(':') ? rawId.slice(1) : rawId;
        const workout = await Workout.findByIdAndUpdate(id, request.body, { returnDocument: 'after' })
            .populate('user', 'name username email') // I don't think that these are needed here 
            .populate('exercises.exercise'); // I don't think that these are needed here 
        return response.status(200).json({
            success: true,
            workout
        });
    } catch (error) {
        console.error('patchWorkout error:', error);
        return response.status(500).json({
            success: false,
            reason: error.message
        });
    }
};

const deleteWorkout = async (request, response) => {
    try {
        const id = request.params.id 
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(404).send({
                success: false,
                reason: "workout_not_found"
            })
        }
        const deleted = await Workout.findByIdAndDelete(id)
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
        return response.send({
            success: false,
            reason: error
        })
    }
}

module.exports = { submitWorkout, getWorkouts, getWorkout, patchWorkout, deleteWorkout };