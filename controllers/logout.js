import RefreshToken from "../models/RefreshToken.js"
import verifyToken from "../utils/verifyTokens.js"

async function logoutController(req, res) {
    const { id: userId } = req.user
    const { refreshToken: tokenString } = req.body

    const invalidResponse = {
        success: false,
        message: "Refresh token invalid",
    }

    const payload = await verifyToken(tokenString)
    if (payload === null) return res.status(400).json(invalidResponse)

    const { exp } = payload
    const refreshToken = await RefreshToken.findOne({
        where: { expiryTime: exp * 1000, userId },
    })
    if (refreshToken === null) return res.status(400).json(invalidResponse)

    await refreshToken.destroy()

    res.json({
        success: true,
        message: "Logout successful",
    })
}

export default logoutController
