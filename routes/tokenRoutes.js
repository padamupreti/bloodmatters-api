import { Router } from "express"

import verifyToken from "../utils/verifyTokens.js"
import { createAccessToken } from "../utils/createTokens.js"

const tokenRouter = Router()

tokenRouter.post("/refresh", async (req, res) => {
    const unauthorizedError = Error("unauthorized")

    try {
        const { refreshToken } = req.body
        if (!refreshToken) throw unauthorizedError
        const userId = await verifyToken(refreshToken)
        if (userId === null) throw unauthorizedError

        const accessToken = await createAccessToken(userId)
        res.json({ success: true, tokenType: "bearer", accessToken })
    } catch (error) {
        if (error.message === "unauthorized")
            return res.status(401).json({
                success: false,
                message: "Refresh Token missing or invalid",
            })

        console.log(`🟥 Error in /refresh route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
})

export default tokenRouter
