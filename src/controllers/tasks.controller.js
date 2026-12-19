import {User} from "../models/user.models.js"
import {Project} from "../models/project.models.js"
import {ProjectMember} from "../models/projectMember.models.js"
import {Task} from "../models/tasks.models.js"
import {Subtask} from "../models/subtask.models.js"
import {TaskStatusEnum, AvailableTaskStatuses} from "../utils/constants.js"

import {ApiResponse} from "../utils/api-response.js"
import {ApiError} from "../utils/api-error.js"
import { asyncHandler } from "../utils/async-handler.js"
import mongoose from "mongoose"
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js"

import multer from "multer"

const listProjectTasks = asyncHandler(async (req, res) => {
    const {projectId} = req.params

    const project = await Project.findById(new mongoose.Types.ObjectId(projectId))

    if(!project){
        throw new ApiError(404, "Project Not Found")
    }

    const tasks = await Task.find({
        projectId: project._id
    }).populate("assignedTo", "avatar username fullname")

    return req
        .status(201)
        .json(new ApiResponse(201,tasks,"tasks fetched successfully"))

})

const createTask = asyncHandler(async (req, res) => {
    const {title, description, assignedTo, status} = req.body
    const {projectId} = req.params

    const project = await Project.findById(new mongoose.Types.ObjectId(projectId))
    
    if(!project){
        throw new ApiError(404, "Project Not Found")
    }

    const file = req.files || []

    const attachments = files.map((file) => {
        return {
            url: `${process.env.SERVER_URL}/images/${file.originalname}`,
            mimetypr: file.mimetype,
            size: file.size
        }
    })

    const task = await Task.create({
        title,
        description,
        project: project._id,
        assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined,
        status,
        assignedBy : new mongoose.Types.ObjectId(req.user._id),
        attachments
    })

    return res
        .status(201)
        .json(new ApiResponse(201, task, "Task created successfully"))
})

const getTaskDetails = asyncHandler(async (req, res) => {
    const {taskId} = req.params
    const task = await Task.aggregate([
        {
            $match:{
                _id : new mongoose.Types.ObjectId(taskId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "assignedTo",
                foreignField: "_id",
                as : "assignedTo",
                pipeline: [
                    {
                        _id: 1,
                        username : 1,
                        fullName : 1,
                        avatar : 1
                    }
                ]
            }
        },
        {
            $lookup: {
                from: "subtasks",
                localField: "_id",
                foreignField: "task",
                as : "subtask",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBy",
                            foreignField: "_id",
                            as : "createdBy",
                            pipeline: [
                                {
                                $project : {
                                    _id: 1,
                                    username: 1,
                                    fullName: 1,
                                    avatar: 1
                                }
                            }
                            ]
                        }
                    },
                    {
                        $addFields: {
                            createdBy : {
                                $arrayElemAt : ["$createdby" , 0]
                            }
                        }
                    }
                ]
            }
        },
        {
            $addFields:{
                assignedTo:{
                    $arrayElemAt: ["assignedTo", 0]
                }
            }
        }

    ])

    if(!task ||task.length === 0){
        throw new ApiError(404,"Task not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, task[0], "task fetched successfully"))
})

const UpdateTask = asyncHandler(async (req, res) => {
    const {taskId} = req.params
    const {title, description} = req.body

    const task = await Task.findByIdAndUpdate(
        new mongoose.Types.ObjectId(taskId),
        {
            title,
            description
        },
        {
            new: true,
            runValidators: true
        }
    )

    if(!task){
        throw new ApiError(404, "Task not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, task, "Task updated successfully"))
})

const deleteTask = asyncHandler(async (req, res) => {
    const {taskId} = req.params
    
    const task = await Task.findByIdAndDelete(new mongoose.Types.ObjectId(taskId))

    return res
        .status(200)
        .json(new ApiResponse(200, task, "Task deleted successfully"))
})

const createSubtask = asyncHandler(async (req, res) => {
    const {taskId} = req.params
    const {title, description} = req.body

    const subtask = await Subtask.create({
        title,
        description,
        task: new mongoose.Types.ObjectId(taskId)
    })

    return res
        .status(201)
        .json(new ApiResponse(201, subtask, "Subtask created successfully"))
})

const updateSubtask = asyncHandler(async (req, res) => {
    const {subtaskId} = req.params
    const {title, description} = req.body

    const subtask = await Subtask.findByIdAndUpdate(
        new mongoose.Types.ObjectId(subtaskId),
        {
            title,
            description
        },
        {
            new: true,
            runValidators: true
        }
    )

    if(!subtask){
        throw new ApiError(404, "Subtask not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, subtask, "Subtask updated successfully"))
})

const deleteSubtask = asyncHandler(async (req, res) => {
    const {subtaskId} = req.params

    const subtask = await Subtask.findByIdAndDelete(new mongoose.Types.ObjectId(subtaskId))

    return res
        .status(200)
        .json(new ApiResponse(200, subtask, "Subtask deleted successfully"))
})

export {
    listProjectTasks,
    createTask,
    getTaskDetails,
    UpdateTask,
    deleteTask,
    createSubtask,
    updateSubtask,
    deleteSubtask 
}