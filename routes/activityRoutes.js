import { Router } from "express"

import statusSchema from "../schemas/statusSchema.js"
import browseController from "../controllers/browse.js"
import ensureUserIdle from "../middleware/ensureIdle.js"
import validate from "../middleware/schemaValidation.js"
import SelfRequestSchema from "../schemas/selfRequest.js"
import authMiddleware from "../middleware/authMiddleware.js"
import selfRequestController from "../controllers/selfRequest.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

activityRouter.get("/browse", ensureUserIdle, browseController)
activityRouter.post(
    "/request/self",
    validate(SelfRequestSchema),
    ensureUserIdle,
    selfRequestController,
)

activityRouter.post("/status", validate(statusSchema), async (req, res) => {
    const { status } = req.body
    const user = req.user
    user.status = status
    await user.save()
    res.json({
        success: true,
        message: `Changed your status to ${status}`,
    })
})

export default activityRouter
