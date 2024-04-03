import bcrypt from "bcrypt"
import { Op } from "sequelize"
import { Router } from "express"

import User from "../models/User.js"
import validatePassword from "../utils/passValidation.js"
import { createAccessToken, createRefreshToken } from "../utils/createTokens.js"

const authRouter = Router()

authRouter.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body
        if (!(await validatePassword(password))) throw new Error("passinvalid")

        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ username }, { email }],
            },
        })
        if (existingUser !== null)
            return res.status(401).json({
                success: false,
                message: "Username or Email already in use",
            })

        const hashedPass = await bcrypt.hash(password, 10)
        const user = await User.create({
            username,
            email,
            password: hashedPass,
        })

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
        if (error.message === "passinvalid")
            return res
                .status(401)
                .json({ success: false, message: "Invalid Password format" })
        else if (error.message.includes("isEmail"))
            return res
                .status(401)
                .json({ success: false, message: "Invalid Email format" })

        console.log(`🟥 Error in /register route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
})

// TODO route to confirm user email

authRouter.post("/login", async (req, res) => {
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
