import {Project} from "../models/project.models.js"
import {Task} from "../models/tasks.models.js"
import {Subtask} from "../models/subtask.models.js"
import {ApiResponse} from "../utils/api-response.js"
import {ApiError} from "../utils/api-error.js"
import { asyncHandler } from "../utils/async-handler.js"
import mongoose from "mongoose"

const listProjectTasks = asyncHandler(async (req, res) => {
    const {projectId} = req.params

    const project = await Project.findById(new mongoose.Types.ObjectId(projectId))

    if(!project){
        throw new ApiError(404, "Project Not Found")
    }

    const tasks = await Task.find({
        project: project._id
    }).populate("assignedTo", "avatar username fullName")

    return res
        .status(200)
        .json(new ApiResponse(200, tasks, "Tasks fetched successfully"))

})

const createTask = asyncHandler(async (req, res) => {
    const {title, description, assignedTo, status} = req.body
    const {projectId} = req.params

    const project = await Project.findById(new mongoose.Types.ObjectId(projectId))
    
    if(!project){
        throw new ApiError(404, "Project Not Found")
    }

    const attachments = (req.files || []).map((file) => {
        return {
            url: `${process.env.SERVER_URL}/images/${file.filename}`,
            mimetype: file.mimetype,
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
        attachment: attachments
    })

    return res
        .status(201)
        .json(new ApiResponse(201, task, "Task created successfully"))
})

const getTaskDetails = asyncHandler(async (req, res) => {
    const {projectId, taskId} = req.params
    const task = await Task.findOne({
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId)
    }).populate("assignedTo", "avatar username fullName")

    if(!task){
        throw new ApiError(404,"Task not found")
    }

    const subtasks = await Subtask.find({task: task._id})
        .populate("createdBy", "username fullName avatar")

    return res
        .status(200)
        .json(new ApiResponse(200, {...task.toObject(), subtasks}, "Task fetched successfully"))
})

const UpdateTask = asyncHandler(async (req, res) => {
    const {projectId, taskId} = req.params
    const {title, description} = req.body

    const task = await Task.findOneAndUpdate(
        {
            _id: new mongoose.Types.ObjectId(taskId),
            project: new mongoose.Types.ObjectId(projectId)
        },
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
    const {projectId, taskId} = req.params
    
    const task = await Task.findOneAndDelete({
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId)
    })

    if(!task){
        throw new ApiError(404, "Task not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, task, "Task deleted successfully"))
})

const createSubtask = asyncHandler(async (req, res) => {
    const {projectId, taskId} = req.params
    const {title} = req.body

    const task = await Task.findOne({
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId)
    })

    if(!task){
        throw new ApiError(404, "Task not found")
    }

    const subtask = await Subtask.create({
        title,
        task: task._id,
        createdBy: req.user._id
    })

    return res
        .status(201)
        .json(new ApiResponse(201, subtask, "Subtask created successfully"))
})

const updateSubtask = asyncHandler(async (req, res) => {
    const {projectId, taskId, subtaskId} = req.params
    const {title} = req.body

    const task = await Task.findOne({
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId)
    }).select("_id")

    if(!task){
        throw new ApiError(404, "Task not found")
    }

    const subtask = await Subtask.findOneAndUpdate(
        {
            _id: new mongoose.Types.ObjectId(subtaskId),
            task: task._id
        },
        {title},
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
    const {projectId, taskId, subtaskId} = req.params

    const task = await Task.findOne({
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId)
    }).select("_id")

    if(!task){
        throw new ApiError(404, "Task not found")
    }

    const subtask = await Subtask.findOneAndDelete({
        _id: new mongoose.Types.ObjectId(subtaskId),
        task: task._id
    })

    if(!subtask){
        throw new ApiError(404, "Subtask not found")
    }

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