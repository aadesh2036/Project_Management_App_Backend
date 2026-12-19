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

const listProjectTasks = asyncHandler(async (req, res) => {

})

const createTask = asyncHandler(async (req, res) => {

})

const getTaskDetails = asyncHandler(async (req, res) => {

})

const UpdateTask = asyncHandler(async (req, res) => {

})

const deleteTask = asyncHandler(async (req, res) => {

})

const createSubtask = asyncHandler(async (req, res) => {

})

const updateSubtask = asyncHandler(async (req, res) => {

})

const deleteSubtask = asyncHandler(async (req, res) => {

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