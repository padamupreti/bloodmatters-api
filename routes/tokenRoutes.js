import { Router } from "express"

import verifyToken from "../utils/verifyTokens.js"
import RefreshSchema from "../schemas/refreshSchema.js"
import validate from "../middleware/schemaValidation.js"
import { createAccessToken, rotateRefreshToken } from "../utils/createTokens.js"

const tokenRouter = Router()

tokenRouter.post("/refresh", validate(RefreshSchema), async (req, res) => {
    const unauthorizedError = Error("unauthorized")

    try {
        const { refreshToken } = req.body
        const payload = await verifyToken(refreshToken)
        if (payload === null) throw unauthorizedError
        const rotatedToken = await rotateRefreshToken(payload)
        if (rotatedToken === null) throw unauthorizedError
        const accessToken = await createAccessToken(payload.sub)
        res.json({
            success: true,
            tokenType: "bearer",
            accessToken,
            refreshToken: rotatedToken,
        })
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
