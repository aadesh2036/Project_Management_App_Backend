import {User} from "../models/user.models.js"
import {ApiError} from "../utils/api-error.js"
import {asyncHandler} from "../utils/async-handler.js"
import jwt from "jsonwebtoken"

import {Project} from "../models/project.models.js"
import {ProjectMember} from "../models/projectMember.models.js"
import mongoose from "mongoose"

export const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

     if(!token){
        throw new ApiError(401, "NO token found")
     }

    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry")        
        if(!user){
        throw new ApiError(401, "Invalid access token")
    }
    req.user = user
    next()
    } catch (error) {
        throw new ApiError(401, "Invalid access token")
    }

})

export const validateProjectPermission = (roles = []) => asyncHandler(async (req,res, next) => {
    const {projectId} = req.params

    if(!projectId){
        throw new ApiError(400, "project id is missing")
    }

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        throw new ApiError(400, "Invalid project id")
    }

    const project = await ProjectMember.findOne({
        project: projectId,
        user: req.user._id
    })

    if(!project){
        throw new ApiError(403, "You are not a member of this project")
    }

    const givenRole = project?.role

    req.user.role = givenRole
    
    if(!roles.includes(givenRole)){
        throw new ApiError(403, "You do not have permission to perform this action")
    }

    next()
})