import { Router } from "express";
import {
    listProjectTasks,
        createTask,
        getTaskDetails,
        UpdateTask,
        deleteTask,
        createSubtask,
        updateSubtask,
        deleteSubtask 
} from "../controllers/tasks.controller.js"

import { validate } from "../middlewares/validator.middleware.js";
import {createProjectValidator,addMembersToProjectValidator} from "../validators/index.js";
import { verifyJWT ,validateProjectPermission} from "../middlewares/auh.middleware.js"
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js";

import {upload} from "../middlewares/multer.middleware.js"

const router = Router()
router.use(verifyJWT)

router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole),listProjectTasks)
    .post(validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.MEMBER]),upload.array("attachments"),createTask)

router.
    route("/:projectId/t/:taskId")
    .get(validateProjectPermission(AvailableUserRole),getTaskDetails)
    .put(validateProjectPermission([UserRoleEnum.ADMIN]),UpdateTask)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]),deleteTask)

router
    .route("/:projectId/t/:taskId/subtasks")
    .post(validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.MEMBER]),createSubtask)

router
    .route("/:projectId/t/:taskId/subtasks/st/:subtaskId")
    .put(validateProjectPermission([UserRoleEnum.ADMIN]),updateSubtask)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]),deleteSubtask)

export default router