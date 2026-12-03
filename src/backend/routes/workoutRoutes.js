const {submitWorkout, getWorkouts, getWorkout, patchWorkout, deleteWorkout, spotWorkout, unspotWorkout, commentOnWorkout} = require('../controllers/workoutController')
const express = require('express')
const workoutRoutes = express.Router()
const {authenticationMiddleware} = require("../middlewares/authMiddlewares")
const multer = require('multer')
const upload = multer({dest: 'src/backend/uploads/'})

workoutRoutes.post("/api/workouts", authenticationMiddleware, upload.array('photos'), submitWorkout)
workoutRoutes.post("/api/workouts/get", authenticationMiddleware, getWorkouts) // isme body bhejni hai, sort aur filter vaali
workoutRoutes.get("/api/workouts/:id", authenticationMiddleware, getWorkout)
workoutRoutes.patch("/api/workouts/:id", authenticationMiddleware, patchWorkout)
workoutRoutes.delete("/api/workouts/:id", authenticationMiddleware, deleteWorkout)
workoutRoutes.patch("/api/workouts/spot/:id", authenticationMiddleware, spotWorkout)
workoutRoutes.patch("/api/workouts/unspot/:id", authenticationMiddleware, unspotWorkout)
workoutRoutes.patch("/api/workouts/comment/:id", authenticationMiddleware, commentOnWorkout)

module.exports = {workoutRoutes}