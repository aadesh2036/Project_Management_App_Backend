import { Router } from "express"
import {
    createProjectNote,
    deleteProjectNote,
    getProjectNote,
    listProjectNotes,
    updateProjectNote
} from "../controllers/notes.controller.js"
import { verifyJWT, validateProjectPermission } from "../middlewares/auh.middleware.js"
import { validate } from "../middlewares/validator.middleware.js"
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js"
import { noteContentValidator, noteIdValidator } from "../validators/index.js"

const router = Router()

router.use(verifyJWT)

router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole), listProjectNotes)
    .post(
        validateProjectPermission([UserRoleEnum.ADMIN]),
        noteContentValidator(),
        validate,
        createProjectNote
    )

router
    .route("/:projectId/n/:noteId")
    .get(
        validateProjectPermission(AvailableUserRole),
        noteIdValidator(),
        validate,
        getProjectNote
    )
    .put(
        validateProjectPermission([UserRoleEnum.ADMIN]),
        noteIdValidator(),
        noteContentValidator(),
        validate,
        updateProjectNote
    )
    .delete(
        validateProjectPermission([UserRoleEnum.ADMIN]),
        noteIdValidator(),
        validate,
        deleteProjectNote
    )

export default router