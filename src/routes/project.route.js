import { Router } from "express";
import {getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addMembersToProject,
    getProjectMembers,
    updateMemberRole,
    deleteMember} from "../controllers/project.contoller.js"

import { validate } from "../middlewares/validator.middleware.js";
import {createProjectValidator,addMembersToProjectValidator} from "../validators/index.js";
import { verifyJWT ,validateProjectPermission} from "../middlewares/auh.middleware.js"
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js";


const router = Router()
router.use(verifyJWT)

router
    .route("/")
    .get(getProjects)
    .post(createProjectValidator,validate,createProject)

router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole),getProjectById)
    .put(validateProjectPermission([UserRoleEnum.ADMIN]),createProjectValidator,validate,updateProject)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]),createProjectValidator,validate,deleteProject)

router
    .route("/:projectId/members")
    .get(getProjectMembers)
    .post(validateProjectPermission([UserRoleEnum.ADMIN]),addMembersToProjectValidator,validate,addMembersToProject)
router
    .route("/:projectId/members/:userId")
    .put(validateProjectPermission([UserRoleEnum.ADMIN]),addMembersToProjectValidator,validate,updateMemberRole)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]),addMembersToProjectValidator, validate, deleteMember)

export default router