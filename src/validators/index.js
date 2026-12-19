import { body, param } from "express-validator";
import {AvailableTaskStatuses, AvailableUserRole} from "../utils/constants.js"

const userRegisterValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username is required")
            .isLowercase()
            .withMessage("Username must be in lowercase")
            .isLength({ min: 3 })
            .withMessage("Username must be of at least 3 characters long"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password is required"),
        body("fullName")
            .optional()
            .trim()
    ];
};

const userLoginValidator = () => {
    return [
        body("email")
            .optional()
            .isEmail()
            .withMessage("Email is invalid"),
        body("password")
            .notEmpty()
            .withMessage("Password is required")
    ];
};

const userChangeCurrentPasswordValidator = () => {
    return [
        body("oldPassword").notEmpty().withMessage("Old password is required"),
        body("newPassword").notEmpty().withMessage("New password is required")
    ];
};

function userForgotPasswordValidator() {
    return [
        body("email")
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid")
    ];
}

const userResetForgotPasswordValidator = () => {
    return [
         body("newPassword")
            .notEmpty()
            .withMessage("Password is required")
    ];
};

const createProjectValidator = () => {
    return [
        body("name")
            .notEmpty()
            .withMessage("Name is required"),
        body("description")
            .optional()
    ]
}

const addMembersToProjectValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid"),
        body("role")
            .notEmpty()
            .withMessage("Role is not required")
            .isIn(AvailableUserRole)
            .withMessage("Role is invalid")
        
    ]
}

const noteContentValidator = () => {
    return [
        body("content")
            .trim()
            .notEmpty()
            .withMessage("Note content is required")
    ]
}

const noteIdValidator = () => {
    return [
        param("noteId")
            .isMongoId()
            .withMessage("Note ID is invalid")
    ]
}

const taskCreateValidator = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Task title is required"),
        body("assignedTo")
            .notEmpty()
            .withMessage("Task assignee is required")
            .bail()
            .isMongoId()
            .withMessage("Task assignee ID is invalid"),
        body("description")
            .optional()
            .trim(),
        body("status")
            .optional()
            .isIn(AvailableTaskStatuses)
            .withMessage("Task status is invalid")
    ]
}

const taskUpdateValidator = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Task title is required"),
        body("description")
            .optional()
            .trim()
    ]
}

const subtaskCreateValidator = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Subtask title is required")
    ]
}

const subtaskUpdateValidator = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Subtask title is required")
    ]
}

const taskIdValidator = () => {
    return [
        param("taskId")
            .isMongoId()
            .withMessage("Task ID is invalid")
    ]
}

const subtaskIdValidator = () => {
    return [
        param("subtaskId")
            .isMongoId()
            .withMessage("Subtask ID is invalid")
    ]
}

export {
    userRegisterValidator,
    userLoginValidator,
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator,
    createProjectValidator,
    addMembersToProjectValidator,
    noteContentValidator,
    noteIdValidator,
    taskCreateValidator,
    taskUpdateValidator,
    subtaskCreateValidator,
    subtaskUpdateValidator,
    taskIdValidator,
    subtaskIdValidator
};