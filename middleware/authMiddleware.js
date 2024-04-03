import User from "../models/User.js"
import verifyToken from "../utils/verifyTokens.js"

async function authMiddleware(req, res, next) {
    const unauthorizedError = Error("unauthorized")

    try {
        const authProp = req.headers.authorization
        if (!authProp) throw unauthorizedError
        const tokenParts = authProp.split(" ")
        if (tokenParts[0] !== "Bearer") throw unauthorizedError
        const userId = await verifyToken(tokenParts[1])
        if (userId === null) throw unauthorizedError
        req.user = await User.findOne({ where: { id: userId } })
        next()
    } catch (error) {
        if (error.message === "unauthorized")
            return res
                .status(401)
                .json({ success: false, message: "401 Unauthorized" })

        console.log(`🟥 Error in auth middleware: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default authMiddleware
