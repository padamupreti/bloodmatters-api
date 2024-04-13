import { Op } from "sequelize"
import { Router } from "express"

import User from "../models/User.js"
import ActivityInfo from "../models/ActivityInfo.js"
import statusSchema from "../schemas/statusSchema.js"
import validate from "../middleware/schemaValidation.js"
import authMiddleware from "../middleware/authMiddleware.js"
import bloodCompatible from "../validators/compatibilityValidation.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

activityRouter.get("/checklogin", async (req, res) => {
    res.json({
        success: true,
        message: `You are logged in as ${req.user.username}!`,
    })
})

activityRouter.get("/users", async (req, res) => {
    const response = []

    // TODO: update user status to and from "Busy" for blood transaction activities
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        where: {
            id: { [Op.ne]: req.user.id },
            status: { [Op.ne]: "Busy" },
        },
        order: [["status"]],
    })

    const { bloodGroup: userBloodGroup } = await ActivityInfo.findOne({
        where: { userId: req.user.id, selfActivity: true },
    })
    for (let user of users) {
        const { username, status } = user
        const { firstName, lastName, gender, bloodGroup } =
            await ActivityInfo.findOne({
                where: { userId: user.id, selfActivity: true },
                attributes: ["firstName", "lastName", "gender", "bloodGroup"],
            })

        if (
            status === "Requester" &&
            !bloodCompatible(bloodGroup, userBloodGroup)
        )
            continue

        response.push({
            fullName: `${firstName} ${lastName}`,
            username,
            bloodGroup,
            gender,
            status,
        })
    }

    res.json({
        success: true,
        users: response,
    })
})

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
