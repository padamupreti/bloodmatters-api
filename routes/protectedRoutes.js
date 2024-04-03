import { Router } from "express"

import authMiddleware from "../middleware/authMiddleware.js"

const protectedRouter = Router()

protectedRouter.use(authMiddleware)

protectedRouter.get("/whoami", async (req, res) => {
    res.json({
        success: true,
        message: `This is protected route being accessed by ${req.user.username}`,
    })
})

export default protectedRouter
