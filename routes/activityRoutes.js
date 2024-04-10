import { Router } from "express"

import authMiddleware from "../middleware/authMiddleware.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

activityRouter.get("/checklogin", async (req, res) => {
    res.json({
        success: true,
        message: `You are logged in as ${req.user.username}!`,
    })
})

export default activityRouter
