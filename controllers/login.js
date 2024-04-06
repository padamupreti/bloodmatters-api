import bcrypt from "bcrypt"

import User from "../models/User.js"
import { createAccessToken, createRefreshToken } from "../utils/createTokens.js"

async function loginController(req, res) {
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
}

export default loginController
