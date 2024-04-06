import { Router } from "express"

import authMiddleware from "../middleware/authMiddleware.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

// TODO create mobile UI and routes side by side for blood transaction activities
activityRouter.get("/donate", async (req, res) => {
    res.json({
        success: true,
        message: `Message after successful donation by ${req.user.username}!`,
    })
})

export default activityRouter
