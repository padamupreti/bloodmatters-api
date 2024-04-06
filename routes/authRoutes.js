import bcrypt from "bcrypt"
import { Router } from "express"
import { Op, ValidationError } from "sequelize"

import User from "../models/User.js"
import LoginSchema from "../schemas/loginSchema.js"
import ActivityInfo from "../models/ActivityInfo.js"
import validate from "../middleware/schemaValidation.js"
import RegisterSchema from "../schemas/registerSchema.js"
import validatePassword from "../validators/passValidation.js"
import { createAccessToken, createRefreshToken } from "../utils/createTokens.js"

const authRouter = Router()

authRouter.post("/register", validate(RegisterSchema), async (req, res) => {
    try {
        // TODO get imageUrl as well from user
        const {
            username,
            email,
            password,
            contact,
            firstName,
            lastName,
            dob,
            gender,
            bloodGroup,
        } = req.body

        const arrPassValidation = await validatePassword(password)
        if (arrPassValidation.length !== 0)
            return res.status(401).json({
                success: false,
                message: "Invalid Password format",
                errors: arrPassValidation,
            })

        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ username }, { email }, { contact }],
            },
        })
        if (existingUser !== null)
            return res.status(401).json({
                success: false,
                message: "Username, Email or Contact already in use",
            })
        const hashedPass = await bcrypt.hash(password, 10)
        let user = User.build({
            username,
            email,
            password: hashedPass,
            contact,
        })
        const activityInfo = ActivityInfo.build({
            // userId: user.id,
            selfActivity: true,
            firstName,
            lastName,
            dob,
            gender,
            bloodGroup,
        })
        await user.validate()
        await activityInfo.validate()
        user = await user.save()
        activityInfo.userId = user.id
        await activityInfo.save()

        const accessToken = await createAccessToken(user.id)
        const refreshToken = await createRefreshToken(user.id)

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
            tokenType: "bearer",
            accessToken,
            refreshToken,
        })
    } catch (error) {
        if (error instanceof ValidationError)
            return res.status(400).json({
                success: false,
                message: "Error validating data",
                errors: error.message.split(/,\n/),
            })

        console.log(`🟥 Error in /register route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
})

// TODO route to confirm user email

authRouter.post("/login", validate(LoginSchema), async (req, res) => {
    const unauthorizedError = Error("unauthorized")

    try {
        const { username, password } = req.body

        const user = await User.findOne({ where: { username } })
        if (user === null) throw unauthorizedError
        if (!(await bcrypt.compare(password, user.password)))
            throw unauthorizedError

        const accessToken = await createAccessToken(user.id)
        const refreshToken = await createRefreshToken(user.id)
        res.json({
            success: true,
            tokenType: "bearer",
            accessToken,
            refreshToken,
        })
    } catch (error) {
        if (error.message === "unauthorized")
            return res.status(401).json({
                success: false,
                message: "Invalid Username or Password",
            })

        console.log(`🟥 Error in /login route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
})

export default authRouter
