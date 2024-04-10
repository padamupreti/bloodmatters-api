import User from "../models/User.js"
import verifyToken from "../utils/verifyTokens.js"
import UnauthorizedError from "../utils/customErrors.js"

async function authMiddleware(req, res, next) {
    const unauthorizedError = new UnauthorizedError(
        "You are not authorized to access this route",
    )

    try {
        const authProp = req.headers.authorization
        if (!authProp) throw unauthorizedError
        const tokenParts = authProp.split(" ")
        if (tokenParts[0] !== "Bearer") throw unauthorizedError
        const payload = await verifyToken(tokenParts[1])
        if (payload === null) throw unauthorizedError
        req.user = await User.findOne({ where: { id: payload.sub } })
        next()
    } catch (error) {
        if (error instanceof UnauthorizedError)
            return res
                .status(401)
                .json({ success: false, status: 401, message: error.message })

        console.log(`🟥 Error in auth middleware: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default authMiddleware
