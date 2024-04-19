import bcrypt from "bcrypt"
import { Op, ValidationError } from "sequelize"

import User from "../models/User.js"
import ActivityInfo from "../models/ActivityInfo.js"
import { validateDOB } from "../validators/dobValidation.js"
import validatePassword from "../validators/passValidation.js"
import { createAccessToken, createRefreshToken } from "../utils/createTokens.js"

async function registerController(req, res) {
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

        if (!(await validateDOB(dob)))
            return res.status(401).json({
                success: false,
                message: "Date of Birth: age needs to be 18-60",
            })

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
        const errors = error.message.split(/,\n/)
        if (error instanceof ValidationError)
            return res.status(400).json({
                success: false,
                message: errors[0],
            })

        console.log(`🟥 Error in /register route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default registerController
