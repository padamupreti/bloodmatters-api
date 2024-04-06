import bcrypt from "bcrypt"

import User from "../models/User.js"
import UnauthorizedError from "../utils/customErrors.js"
import { createAccessToken, createRefreshToken } from "../utils/createTokens.js"

async function loginController(req, res) {
    const unauthorizedError = new UnauthorizedError(
        "Invalid Username or Password",
    )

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
        if (error instanceof UnauthorizedError)
            return res.status(401).json({
                success: false,
                message: error.message,
            })

        console.log(`🟥 Error in /login route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default loginController
