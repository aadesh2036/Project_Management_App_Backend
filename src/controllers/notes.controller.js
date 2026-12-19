import { ProjectNote } from "../models/note.model.js"
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"

const listProjectNotes = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const notes = await ProjectNote.find({ project: projectId })
        .sort({ createdAt: -1 })
        .populate("createdBy", "username fullName avatar")

    return res
        .status(200)
        .json(new ApiResponse(200, notes, "Project notes fetched successfully"))
})

const createProjectNote = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const { content } = req.body

    const note = await ProjectNote.create({
        project: projectId,
        createdBy: req.user._id,
        content
    })

    return res
        .status(201)
        .json(new ApiResponse(201, note, "Project note created successfully"))
})

const getProjectNote = asyncHandler(async (req, res) => {
    const { projectId, noteId } = req.params
    const note = await ProjectNote.findOne({ _id: noteId, project: projectId })
        .populate("createdBy", "username fullName avatar")

    if (!note) {
        throw new ApiError(404, "Project note not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, note, "Project note fetched successfully"))
})

const updateProjectNote = asyncHandler(async (req, res) => {
    const { projectId, noteId } = req.params
    const { content } = req.body

    const note = await ProjectNote.findOneAndUpdate(
        { _id: noteId, project: projectId },
        { content },
        { new: true, runValidators: true }
    ).populate("createdBy", "username fullName avatar")

    if (!note) {
        throw new ApiError(404, "Project note not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, note, "Project note updated successfully"))
})

const deleteProjectNote = asyncHandler(async (req, res) => {
    const { projectId, noteId } = req.params
    const note = await ProjectNote.findOneAndDelete({ _id: noteId, project: projectId })

    if (!note) {
        throw new ApiError(404, "Project note not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, note, "Project note deleted successfully"))
})

export {
    listProjectNotes,
    createProjectNote,
    getProjectNote,
    updateProjectNote,
    deleteProjectNote
}