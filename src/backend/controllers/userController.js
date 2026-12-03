const {User} = require("../models/userModel")
const bcrypt = require("bcrypt");
const { request } = require("http");
const jwt = require("jsonwebtoken")
const { default: mongoose } = require("mongoose");

require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env")
});

const SECRET_KEY = process.env.SECRET_KEY

const createUser = async (request, response) => {
    try {
        const {email, password, name, username} = request.body
        const user_query = await User.find({
            email: email
        }).exec()
        if (user_query.length >= 1) {
            response.status(409).send({
                success: false,
                reason: "user_already_exists"
            })
            return;
        }
        const newUser = {
            email: email, 
            name: name, 
            username: username,
            password: await bcrypt.hash(password, 10)
        }
        const data = await User.create(newUser)
        const token = jwt.sign({
            "id":data._id
        }, SECRET_KEY, {"expiresIn":"1hr"})
        response.status(201).send({
            success: true,
            token: token
        })
        return;
    } catch (error) {
        response.send({
            success: false,
            reason: "some_error_occured",
            error: error
        })
        return;
    }
}

const loginUser = async (request, response) => {
    try {
        const {email, password} = request.body 
        const user_query = await User.find({
            email: email
        }).exec()
        if (user_query.length < 1) {
            response.status(409).send({
                success: false,
                reason: "user_not_found"
            })
            return;
        }
        const check_user = await bcrypt.compare(password, user_query[0].password)
        if (!check_user) {
            response.send({
                success: false,
                reason: "invalid_password"
            })
            return;
        }
        const token = jwt.sign({
            "id":user_query[0]._id
        }, SECRET_KEY, {"expiresIn":"1hr"})
        const user = user_query[0].toObject()
        delete user.password
        response.send({success: true, user: user, token: token})
    } catch (error) {
        response.send({
            success: false,
            reason: "some_error_occured",
            error: error
        })
        return;
    }
}

const getUserFromToken = async (request, response) => { // this is used in the getCurrentUser function in the auth utils
    try {
        const user = await User.findById(request.user.id)
        if (!user) {
            return response.status(404).send({
                success: false,
                reason: 'user_not_found'
            })
        }
        return response.send({
            "success": true,
            "id": user._id.toString(),
            "email": user.email,
            "username": user.username,
            "name": user.name
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

const updateUser = async (request, response) => {
    try {
        const id = request.params.id 
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
            })
        }
        if (id != request.user.id) {
            return response.status(404).send({
                success: false,
                reason: "operation_not_allowed"
            })
        }
        const data = await User.findByIdAndUpdate(id, request.body, {returnDocument: 'after', runValidators: true})
        if (data) {
            return response.status(201).send({
                success: true
            })
        }
        return response.status(404).send({
            success: false,
            reason: 'user_not_found'
        })
    } catch (error) {
        return response.status(500).send({
            success: false,
            reason: error
        })
    }
}

const authenticateUserFronToken = (request, response) => { // this is used in the authenticate and authorize user function 
    // which checks the user's permissions and token before rendering a page
    return response.send({
        success: true
    })
}

const getUserFromId = async (request, response) => {
    try {
        const id = request.params.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
            })
        }
        const user = await User.findById(id).select('-password')
        response.send({
            success: true,
            user
        })
        return
    } catch (error) {
        response.send({
            success: false,
            reason: error
        })
    }
}

const deleteUser = async (request, response) => {
    try {
        const id = request.params.id 
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
            })
        }
        if (id != request.user.id) {
            return response.send({
                success: false,
                reason: 'operation_not_allowed'
            })
        }
        const deleted = await User.findByIdAndDelete(id);
        if (!deleted) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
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

const followUser = async (request, response) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(request.params.id)) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
            })
        }
        if (request.user.id === request.params.id) {
            return response.status(422).send({
                success: false,
                reason: "cannot_follow_yourself"
            })
        }
        const [current_user, other_user] = await Promise.all([
            User.exists({ _id: request.user.id}),
            User.exists({ _id: request.params.id})
        ])
        if (!current_user || !other_user) {
            return response.status(404).send({
                success: false, 
                reason: 'user_not_found'
            })
        }
        const [updated_current_user, updated_other_user] = await Promise.all([
            User.findByIdAndUpdate(current_user._id, { $addToSet: {following: other_user._id} }, {returnDocument: 'after', runValidators: true}),
            User.findByIdAndUpdate(other_user._id, { $addToSet: {followers: current_user._id} }, {returnDocument: 'after', runValidators: true})
        ])
        if (!updated_current_user || !updated_other_user) {
            return response.status(503).send({
                success: false,
                reason: 'please_try_again'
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

const unfollowUser = async (request, response) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(request.params.id)) {
            return response.status(404).send({
                success: false,
                reason: "user_not_found"
            })
        }
        if (request.user.id === request.params.id) {
            return response.status(422).send({
                success: false,
                reason: "cannot_unfollow_yourself"
            })
        }
        const [current_user, other_user] =  await Promise.all([
            User.exists({ _id: request.user.id}),
            User.exists({ _id: request.params.id})
        ])
        if (!current_user || !other_user) {
            return response.status(404).send({
                success: false,
                reason: 'user_not_found'
            })
        }
        const [updated_current_user, updated_other_user] = await Promise.all([
            User.findByIdAndUpdate(current_user._id, { $pull: {following: other_user._id} } , {returnDocument: 'after', runValidators: true}),
            User.findByIdAndUpdate(other_user._id, { $pull: {followers: current_user._id} } , {returnDocument: 'after', runValidators: true})
        ])
        if (!updated_current_user || !updated_other_user) {
            return response.status(503).send({
                success: false,
                reason: 'please_try_again'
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

module.exports = { createUser, loginUser, getUserFromToken, updateUser, authenticateUserFronToken, getUserFromId, deleteUser, followUser, unfollowUser }