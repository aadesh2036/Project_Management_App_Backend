import { Router } from "express";
import {registerUser} from "../controllers/auth.controller.js"
import { login } from "../controllers/auth.controller.js";
import { logoutUser } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userLoginValidator, userRegisterValidator } from "../validators/index.js";
import { verifyJWT } from "../middlewares/auh.middleware.js"

const router = Router()

router.route("/register").post(userRegisterValidator(),validate,registerUser)
router.route("/login").post(userLoginValidator(), validate, login)
//secure routes
router.route("/logoutUser").post(verifyJWT, logoutUser)


export default router