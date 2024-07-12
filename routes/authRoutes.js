import { Router } from "express"

import LoginSchema from "../schemas/loginSchema.js"
import loginController from "../controllers/login.js"
import validate from "../middleware/schemaValidation.js"
import RegisterSchema from "../schemas/registerSchema.js"
import registerController from "../controllers/register.js"

const authRouter = Router()

authRouter.post("/register", validate(RegisterSchema), registerController)
// TODO route to confirm user email
authRouter.post("/login", validate(LoginSchema), loginController)

// TODO generic unauthorized error handler middleware

export default authRouter
